import db from "../../../db/db.js";
import { user_persona } from "../../../db/index.js";
import { userInsights } from "../../../db/index.js";
import { keys } from "../../../db/index.js";
import { writing_style } from "../../../db/index.js";

import { eq, and, isNull } from "drizzle-orm";
import { contentGenerationService } from "../../automation/service/ai/service/v2/content_gene_v2.service.js";
import { buildPrompt } from "./prompt.service.js";

import { linkedinTokens, posts_v2, linkedin_oauth_token } from "../../../db/index.js";

import { decrypt } from "../../../shared/utils/encrypt-decrypt-key.js";
import axios from "axios";
import logger from "../../../shared/pino/logger.js";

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
  );

  return { content, key };
};

export const deletePostService = async (postId: string, user_id: string) => {
  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(
      and(
        eq(posts_v2.id, postId as string),
        eq(posts_v2.user_id, user_id),
        isNull(posts_v2.deleted_at),
      ),
    );

  if (!postData) {
    logger.warn({ module: "post", service: "post", action: "deletePostService", userId: user_id, postId }, "post not found or already deleted");
    throw new Error("Post not found or post already deleted");
  }

  //   get stored token
  const [tokenRow] = await db
    .select()
    .from(linkedinTokens)
    .where(eq(linkedinTokens.user_id, user_id))
    .limit(1);

  if (!tokenRow) {
    logger.warn({ module: "post", service: "post", action: "deletePostService", userId: user_id, postId }, "linkedin token not found");
    throw new Error("No LinkedIn token found — user must connect LinkedIn");
  }

  if (tokenRow.expires_at < new Date()) {
    logger.warn({ module: "post", service: "post", action: "deletePostService", userId: user_id, postId }, "linkedin token expired");
    throw new Error("LinkedIn token expired — user must reconnect LinkedIn");
  }

  //   get linkedin_id from linkedin_oauth_token table
  const [oauthRow] = await db
    .select({ linkedin_id: linkedin_oauth_token.google_id })
    .from(linkedin_oauth_token)
    .where(eq(linkedin_oauth_token.user_id, user_id))
    .limit(1);

  if (!oauthRow?.linkedin_id) {
    logger.warn({ module: "post", service: "post", action: "deletePostService", userId: user_id, postId }, "linkedin id not found for user");
    throw new Error("No LinkedIn ID found for user");
  }

  if (!postData.linkedin_post_urn) {
    logger.info(
      { module: "post", service: "post", action: "deletePostService", userId: user_id, postId },
      "linkedin post urn not found, soft-deleting post in database only"
    );

    await db
      .update(posts_v2)
      .set({
        status: "deleted",
        deleted_at: new Date(),
        updated_at: new Date(),
      })
      .where(
        and(
          eq(posts_v2.id, postId as string),
          eq(posts_v2.user_id, user_id)
        )
      );
    return;
  }

  //  decrypt token
  const accessToken = decrypt(tokenRow.access_token, user_id);

  const encodedUrn = encodeURIComponent(postData.linkedin_post_urn!);

  try {
    await axios.delete(
      `https://api.linkedin.com/rest/posts/${encodedUrn}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "LinkedIn-Version": "202506",
          "X-Restli-Protocol-Version": "2.0.0",
        },
      },
    );

    logger.info(
      { module: "post", service: "post", action: "deletePostService", userId: user_id, postId, linkedinPostUrn: postData.linkedin_post_urn },
      "post deleted from linkedin"
    );
  } catch (error) {
    if (axios.isAxiosError(error)) {
      logger.error(
        {
          module: "post",
          service: "post",
          action: "deletePostService",
          userId: user_id,
          postId,
          status: error.response?.status,
          responseData: error.response?.data,
          err: error.message,
        },
        "linkedin post deletion failed"
      );

      throw new Error(
        error.response?.data?.message ?? "LinkedIn deletion failed",
      );
    }

    const err = error instanceof Error ? error : new Error(String(error));
    logger.error(
      { module: "post", service: "post", action: "deletePostService", userId: user_id, postId, err: err.message, stack: err.stack },
      "unexpected error during linkedin post deletion"
    );
    throw error;
  }

  await db
    .update(posts_v2)
    .set({
      status: "deleted",
      deleted_at: new Date(),
      updated_at: new Date(),
    })
    .where(
      and(
        eq(posts_v2.id, postId as string),
        eq(posts_v2.user_id, user_id)
      )
    );

  logger.info(
    { module: "post", service: "post", action: "deletePostService", userId: user_id, postId },
    "post soft-deleted in database"
  );
};
