import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2, draft_tokens, user_preferences, users } from "../../../../db/index.js";
import { and, desc, eq, isNull, gt } from "drizzle-orm";
import { generateDraftToken, hashDraftToken } from "../../services/token.service.js";
import { env } from "../../../../config/env.js";
import { emailQueueV2 } from "../../../../jobs/queues/v2/email.queue.js";
import logger from "../../../../shared/logger/logger.js";

// create manual post
export const createPost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "createPost" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { content, schedule_at } = req.body;

  if (!content) {
    logger.warn({ module: "post", controller: "post", subController: "createPost", userId: user_id }, "post content is missing");
    return res.status(400).json({
      success: false,
      msg: "Content is required",
    });
  }

  // Determine if this is a scheduled post
  let postStatus: "draft" | "scheduled" = "draft";
  let scheduledAt: Date | null = null;

  if (schedule_at) {
    const parsed = new Date(schedule_at);
    if (isNaN(parsed.getTime()) || parsed <= new Date()) {
      logger.warn({ module: "post", controller: "post", subController: "createPost", userId: user_id, schedule_at }, "invalid or past schedule_at value");
      return res.status(400).json({
        success: false,
        msg: "schedule_at must be a valid future date",
      });
    }
    postStatus = "scheduled";
    scheduledAt = parsed;
  }

  const [savedPost] = await db
    .insert(posts_v2)
    .values({
      user_id,
      generated_content: content,
      status: postStatus,
      schedule_at: scheduledAt,
    })
    .returning();

  logger.info(
    { module: "post", controller: "post", subController: "createPost", userId: user_id, postId: savedPost?.id, status: postStatus },
    "manual post created"
  );

  return res.status(201).json({
    success: true,
    result: savedPost,
  });
};

// get all posts of users
export const getAllPosts = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "getAllPosts" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const page = Number(req.query.page);
  const limit = 10;
  const offset = (page - 1) * limit;

  const posts = await db
    .select()
    .from(posts_v2)
    .where(and(eq(posts_v2.user_id, user_id), isNull(posts_v2.deleted_at)))
    .orderBy(desc(posts_v2.created_at), desc(posts_v2.id))
    .limit(limit)
    .offset(offset);

  logger.info(
    { module: "post", controller: "post", subController: "getAllPosts", userId: user_id, page, count: posts.length },
    "fetched user posts"
  );

  return res.status(200).json({
    success: true,
    result: posts,
    count: posts.length,
  });
};

// get single posts by id and user-id
export const getPostsByIdAndUserId = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "getPostsByIdAndUserId" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!postId) {
    logger.warn({ module: "post", controller: "post", subController: "getPostsByIdAndUserId", userId: user_id }, "post id is missing");
    return res.status(400).json({
      success: false,
      msg: "Post id is required",
    });
  }

  const [post] = await db
    .select()
    .from(posts_v2)
    .where(
      and(
        eq(posts_v2.user_id, user_id),
        eq(posts_v2.id, postId as string),
        isNull(posts_v2.deleted_at),
      ),
    );

  if (!post) {
    logger.warn({ module: "post", controller: "post", subController: "getPostsByIdAndUserId", userId: user_id, postId }, "post not found");
    return res.status(404).json({
      success: false,
      msg: "Post not found, may be post are deleted",
    });
  }

  logger.info({ module: "post", controller: "post", subController: "getPostsByIdAndUserId", userId: user_id, postId }, "fetched post by id");

  return res.status(200).json({
    success: true,
    result: post,
  });
};

// archive post
export const archivePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "archivePost" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!postId) {
    logger.warn({ module: "post", controller: "post", subController: "archivePost", userId: user_id }, "post id is missing");
    return res.status(400).json({
      success: false,
      msg: "Post id is required",
    });
  }

  const [updatedPost] = await db
    .update(posts_v2)
    .set({
      status: "archived",
      updated_at: new Date(),
    })
    .where(
      and(
        eq(posts_v2.id, postId as string),
        eq(posts_v2.user_id, user_id),
        isNull(posts_v2.deleted_at)
      )
    )
    .returning();

  if (!updatedPost) {
    logger.warn({ module: "post", controller: "post", subController: "archivePost", userId: user_id, postId }, "post not found or already deleted");
    return res.status(404).json({
      success: false,
      msg: "Post not found or already deleted",
    });
  }

  logger.info({ module: "post", controller: "post", subController: "archivePost", userId: user_id, postId }, "post archived");

  return res.status(200).json({
    success: true,
    result: updatedPost,
  });
};

// unarchive post
export const unarchivePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "unarchivePost" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!postId) {
    logger.warn({ module: "post", controller: "post", subController: "unarchivePost", userId: user_id }, "post id is missing");
    return res.status(400).json({
      success: false,
      msg: "Post id is required",
    });
  }

  const [updatedPost] = await db
    .update(posts_v2)
    .set({
      status: "draft",
      updated_at: new Date(),
    })
    .where(
      and(
        eq(posts_v2.id, postId as string),
        eq(posts_v2.user_id, user_id),
        isNull(posts_v2.deleted_at)
      )
    )
    .returning();

  if (!updatedPost) {
    logger.warn({ module: "post", controller: "post", subController: "unarchivePost", userId: user_id, postId }, "post not found or already deleted");
    return res.status(404).json({
      success: false,
      msg: "Post not found or already deleted",
    });
  }

  logger.info({ module: "post", controller: "post", subController: "unarchivePost", userId: user_id, postId }, "post unarchived");

  return res.status(200).json({
    success: true,
    result: updatedPost,
  });
};

// send review email manually for a draft post
export const sendReviewEmail = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "sendReviewEmail" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const postId = req.params.postId as string;

  if (!postId) {
    logger.warn({ module: "post", controller: "post", subController: "sendReviewEmail", userId: user_id }, "post id is missing");
    return res.status(400).json({
      success: false,
      msg: "Post id is required",
    });
  }

  //  Fetch post 
  const [post] = await db
    .select()
    .from(posts_v2)
    .where(
      and(
        eq(posts_v2.id, postId as string),
        eq(posts_v2.user_id, user_id),
        eq(posts_v2.status, "draft"),
        isNull(posts_v2.deleted_at)
      )
    )
    .limit(1);

  if (!post) {
    logger.warn({ module: "post", controller: "post", subController: "sendReviewEmail", userId: user_id, postId }, "draft post not found");
    return res.status(404).json({
      success: false,
      msg: "Draft post not found",
    });
  }

  // Get user preference for review window hours
  const [userPre] = await db
    .select()
    .from(user_preferences)
    .where(eq(user_preferences.user_id, user_id));

  const reviewWindowHours = userPre?.review_windows_hours ?? 24;
  const expiresAt = new Date(Date.now() + reviewWindowHours * 60 * 60 * 1000);

  //  Generate a fresh token
  const token = generateDraftToken();
  const hashToken = hashDraftToken(token);

  // Check for an existing unused token for this post
  const [existingToken] = await db
    .select()
    .from(draft_tokens)
    .where(
      and(
        eq(draft_tokens.post_id, postId),
        eq(draft_tokens.used, false)
      )
    )
    .limit(1);

  if (existingToken) {
    // Overwrite hash and extend expiry date on existing row
    await db
      .update(draft_tokens)
      .set({
        token_hash: hashToken,
        expires_at: expiresAt,
        updated_at: new Date()
      })
      .where(eq(draft_tokens.id, existingToken.id));
  } else {
    // Insert a new token row
    await db.insert(draft_tokens).values({
      token_hash: hashToken,
      post_id: postId,
      expires_at: expiresAt,
      updated_at: new Date(),
    });
  }

  //  Get user details
  const [user] = await db
    .select({ email: users.email, name: users.name })
    .from(users)
    .where(eq(users.id, user_id))
    .limit(1);

  if (!user) {
    logger.error({ module: "post", controller: "post", subController: "sendReviewEmail", userId: user_id, postId }, "user not found while sending review email");
    return res.status(404).json({
      success: false,
      msg: "User not found",
    });
  }

  const reviewUrl = `${env.CLIENT_URL}/review/${token}`;

  // Queue email job
  await emailQueueV2.add("review_draft", {
    type: "review_draft",
    to: user.email,
    name: user.name,
    reviewUrl,
    contentPreview: post.generated_content,
    generatedAt: new Date().toLocaleDateString(),
  });

  logger.info(
    { module: "post", controller: "post", subController: "sendReviewEmail", userId: user_id, postId, reviewWindowHours },
    "review email queued"
  );

  return res.status(200).json({
    success: true,
    msg: "Review email sent successfully!",
  });
};

// manual review / edit post content directly
export const manualReviewPost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post", subController: "manualReviewPost" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const postId = req.params.postId as string;
  const { edited_content } = req.body;

  if (!postId) {
    logger.warn({ module: "post", controller: "post", subController: "manualReviewPost", userId: user_id }, "post id is missing");
    return res.status(400).json({
      success: false,
      msg: "Post id is required",
    });
  }

  if (!edited_content) {
    logger.warn({ module: "post", controller: "post", subController: "manualReviewPost", userId: user_id, postId }, "edited content is missing");
    return res.status(400).json({
      success: false,
      msg: "Content is required",
    });
  }

  const [postData] = await db
    .update(posts_v2)
    .set({
      edited_content,
      updated_at: new Date(),
    })
    .where(
      and(
        eq(posts_v2.id, postId as string),
        eq(posts_v2.user_id, user_id),
        isNull(posts_v2.deleted_at)
      )
    )
    .returning();

  if (!postData) {
    logger.warn({ module: "post", controller: "post", subController: "manualReviewPost", userId: user_id, postId }, "post not found or already deleted");
    return res.status(404).json({
      success: false,
      msg: "Post not found or already deleted",
    });
  }

  logger.info({ module: "post", controller: "post", subController: "manualReviewPost", userId: user_id, postId }, "post manually reviewed and edited");

  return res.status(200).json({
    success: true,
    msg: "Post reviewed and edited successfully",
    result: postData,
  });
};