import { publishToLinkedIn } from "../../automation/services/linkedin-publish.service.js";
import db from "../../../db/db.js";
import { user_persona } from "../../../db/index.js";
import { userInsights } from "../../../db/index.js";
import { keys } from "../../../db/index.js";
import { writing_style } from "../../../db/index.js";

import { eq, and, isNull, gt } from "drizzle-orm";
import { contentGenerationService } from "../../automation/services/v2/content-generation.service.js";
import { buildPrompt } from "./prompt.service.js";

import { draft_tokens, linkedinTokens, posts_v2, linkedin_oauth_token } from "../../../db/index.js";

import { decrypt } from "../../../shared/utils/encrypt-decrypt-key.js";
import {
  deleteLinkedInPost,
  LinkedInDeleteError,
} from "../../../integrations/social/linkedin/linkedin.publisher.js";
import logger from "../../../shared/logger/logger.js";

export const getUserPostContext = async (user_id: string) => {
  const [[persona], [insights], [style], [key]] = await Promise.all([
    db.select().from(user_persona).where(eq(user_persona.user_id, user_id)),
    db.select().from(userInsights).where(eq(userInsights.user_id, user_id)),
    db.select().from(writing_style).where(eq(writing_style.user_id, user_id)),
    db.select().from(keys).where(eq(keys.user_id, user_id)),
  ]);
  return { persona, insights, style, key };
};

export const generatePostContent = async (user_id: string) => {
  const { persona, insights, style, key } = await getUserPostContext(user_id);

  if (!persona) {
    logger.warn({ module: "post", service: "post", action: "generatePostContent", userId: user_id }, "user persona not found");
    throw new Error("User persona not found");
  }
  if (!style) {
    logger.warn({ module: "post", service: "post", action: "generatePostContent", userId: user_id }, "writing style not found");
    throw new Error("Writing style not found");
  }
  if (!key) {
    logger.warn({ module: "post", service: "post", action: "generatePostContent", userId: user_id }, "ai key not configured");
    throw new Error("AI key not configured");
  }

  const prompt = buildPrompt(
    { role: persona.role, focus: persona.focus, goal: persona.goal },
    insights ?? null,
    style,
  );

  logger.info(
    { module: "post", service: "post", action: "generatePostContent", userId: user_id, provider: key.ai_key_provider },
    "generating post content"
  );

  const content = await contentGenerationService(
    prompt,
    key.ai_key_provider,
    key.ai_api_key,
    user_id,
    key.model_name,
  );

  return { content, key };
};

export class PostDeleteError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function deletePostService(postId: string, userId: string) {
  return db.transaction(async (tx) => {
    const owned = and(eq(posts_v2.id, postId), eq(posts_v2.user_id, userId), isNull(posts_v2.deleted_at));
    const [post] = await tx.select().from(posts_v2).where(owned).for("update");
    if (!post) throw new PostDeleteError(404, "Post not found or already deleted.");

    if (post.linkedin_post_urn) {
      const [credential] = await tx.select({ account: linkedin_oauth_token.google_id, token: linkedinTokens.access_token, expires: linkedinTokens.expires_at })
        .from(linkedinTokens)
        .innerJoin(linkedin_oauth_token, eq(linkedin_oauth_token.user_id, linkedinTokens.user_id))
        .where(eq(linkedinTokens.user_id, userId)).limit(1);
      if (!credential?.account || credential.expires <= new Date()) {
        throw new PostDeleteError(409, "Reconnect LinkedIn before deleting this post.");
      }
      let accessToken: string;
      try {
        accessToken = decrypt(credential.token, userId);
      } catch {
        throw new PostDeleteError(409, "Cannot read LinkedIn credentials. Reconnect LinkedIn.");
      }
      try {
        await deleteLinkedInPost(accessToken, post.linkedin_post_urn);
      } catch (error) {
        if (!(error instanceof LinkedInDeleteError)) throw error;
        logger.warn({ postId, userId, status: error.status }, error.message);
        throw new PostDeleteError(error.status, error.message);
      }
    } else if (post.status === "published" || post.published_at || post.published_content != null) {
      throw new PostDeleteError(409, "Missing LinkedIn post ID. Verify the original post on LinkedIn and contact support.");
    }

    const now = new Date();
    await tx.update(posts_v2).set({
      status: "deleted", deleted_at: now, updated_at: now, schedule_at: null,
    }).where(owned);
    await tx.update(draft_tokens).set({ used: true, used_at: now })
      .where(and(eq(draft_tokens.post_id, postId), eq(draft_tokens.used, false)));
  });
}

// Serialize publication with deletion across manual, review and queued requests.
export async function publishStoredPost(postId: string, options: {
  userId?: string;
  draftTokenHash?: string;
  queued?: boolean;
}) {
  return db.transaction(async (tx) => {
    const [post] = await tx.select().from(posts_v2).where(and(
      eq(posts_v2.id, postId), isNull(posts_v2.deleted_at),
      options.userId ? eq(posts_v2.user_id, options.userId) : undefined,
      options.queued ? eq(posts_v2.status, "draft") : undefined,
    )).for("update");
    if (!post || post.status === "deleted" || post.status === "published" || post.linkedin_post_urn) return;
    if (options.draftTokenHash) {
      const [claimed] = await tx.update(draft_tokens).set({ used: true, used_at: new Date() })
        .where(and(eq(draft_tokens.post_id, postId), eq(draft_tokens.token_hash, options.draftTokenHash),
          eq(draft_tokens.used, false), gt(draft_tokens.expires_at, new Date()))).returning();
      if (!claimed) return;
    }
    const content = post.edited_content ?? post.generated_content;
    const data = await publishToLinkedIn(post.user_id, content, tx);
    await tx.update(posts_v2).set({
      status: "published", published_content: content, published_at: new Date(),
      linkedin_post_urn: data.id, updated_at: new Date(),
    }).where(eq(posts_v2.id, postId));
    return { postData: post, content, data };
  });
}
