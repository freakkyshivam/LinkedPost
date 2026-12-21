import { ModelError } from "../../../../integrations/ai/models.js";
import type { Request, Response } from "express";
import { keys, posts, topics, users } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { and, asc, desc, eq, sql, count } from "drizzle-orm";

import { publishToLinkedIn } from "../../../automation/services/linkedin-publish.service.js";
import { getLinkedInPostUrl } from "../../../../integrations/social/linkedin/linkedin.publisher.js";
import { emailQueue } from "../../../../jobs/queues/v1/email.queue.js";
import { generateContent } from "../../../automation/services/v1/content-generation.service.js";
import { success } from "zod";
import logger from "../../../../shared/logger/logger.js";

export const getAllPosts = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "post_v1", subController: "getAllPosts" }, "unauthorized getAllPosts attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const page = Number(req.query.page) || 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const [result, total] = await Promise.all([
    await db
      .select({
        id: posts.id,
        content: posts.content,
        status: posts.status,
        posted_at: posts.posted_at,
        created_at: posts.created_at,
        topic_id: posts.topic_id,
        topic_name: topics.topic_name,
      })
      .from(posts)
      .leftJoin(topics, eq(posts.topic_id, topics.id))
      .where(eq(posts.user_id, req.user.id))
      .orderBy(desc(posts.created_at), desc(posts.id))
      .limit(limit)
      .offset(offset),

    db
      .select({ count: count() })
      .from(posts)
      .where(eq(posts.user_id, req.user.id)),
  ]);

  const totalCount = Number(total?.[0]?.count ?? 0);
  logger.info({ module: "user", controller: "post_v1", subController: "getAllPosts", userId: req.user.id, page, count: result.length }, "fetched v1 user posts");

  return res.json({
    success: true,
    data: result,
    page,
    totalPages: Math.ceil(totalCount / limit),
  });
};

export const getPost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "post_v1", subController: "getPost" }, "unauthorized getPost attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { id } = req.params;

  const [post] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id as string), eq(posts.user_id, req.user.id)))
    .limit(1);

  if (!post) {
    logger.warn({ module: "user", controller: "post_v1", subController: "getPost", userId: req.user.id, postId: id }, "post not found");
    return res.status(404).json({ success: false, msg: "Post not found" });
  }

  logger.info({ module: "user", controller: "post_v1", subController: "getPost", userId: req.user.id, postId: id }, "fetched v1 post");

  return res.json({ success: true, data: post });
};

export const publishPost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "post_v1", subController: "publishPost" }, "unauthorized publishPost attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { id } = req.params;

  // get post — must belong to this user
  const [post] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id as string), eq(posts.user_id, req.user.id)))
    .limit(1);

  if (!post) {
    logger.warn({ module: "user", controller: "post_v1", subController: "publishPost", userId: req.user.id, postId: id }, "post not found");
    return res.status(404).json({ success: false, msg: "Post not found" });
  }

  // only allow publishing pending or failed posts
  if (post.status === "posted") {
    logger.warn({ module: "user", controller: "post_v1", subController: "publishPost", userId: req.user.id, postId: id }, "post already published");
    return res.status(400).json({
      success: false,
      msg: "Post already published",
    });
  }

  // publish to LinkedIn
  try {
    const data = await publishToLinkedIn(req.user.id, post.content);
    // update post status
    const [postData] = await db
      .update(posts)
      .set({
        status: "posted",
        posted_at: new Date(),
      })
      .where(eq(posts.id, id as string))
      .returning({
        content: posts.content,
      });

    let topicData;
    // increment post_count on topic
    if (post.topic_id) {
      [topicData] = await db
        .update(topics)
        .set({ post_count: sql`${topics.post_count} + 1` })
        .where(eq(topics.id, post.topic_id))
        .returning({
          topicName: topics.topic_name,
        });
    }

    if(!postData || !topicData){
      logger.warn({ module: "user", controller: "post_v1", subController: "publishPost", userId: req.user.id, postId: id }, "topic or post data missing after publish");
      return res.status(400).json({
        success :false,
        msg : "Topic or post data are missing"
      })
    }
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);
    if (!user) {
      logger.error({ module: "user", controller: "post_v1", subController: "publishPost", userId: req.user.id, postId: id }, "user not found for post_success email");
      return res.status(404).json({ success: false, msg: "User not found" });
    }
    const postUrl = getLinkedInPostUrl(data.id);
    await emailQueue.add("post_success", {
      type: "post_success",
      to: user.email,
      name: user.name,
      topicName: topicData?.topicName,
      contentPreview: postData?.content,
      publishedAt: new Date().toLocaleDateString(),
      postUrl: postUrl,
    });
    logger.info({ module: "user", controller: "post_v1", subController: "publishPost", userId: req.user.id, postId: id, linkedinPostUrn: data.id }, "v1 post published to linkedin");
    return res.json({ success: true, msg: "Post published successfully" });
  } catch (error: any) {
    logger.error(
      { module: "user", controller: "post_v1", subController: "publishPost", userId: req.user.id, postId: id, err: error?.message, stack: error?.stack },
      "failed to publish v1 post to linkedin"
    );
    if (
      error.message.includes("token expired") ||
      error.message.includes("token found")
    ) {
      return res.status(400).json({ success: false, msg: error.message });
    }
    return res
      .status(500)
      .json({ success: false, msg: "Failed to publish to LinkedIn" });
  }
};

//  Delete Post
export const deletePost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "post_v1", subController: "deletePost" }, "unauthorized deletePost attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { id } = req.params;

  const [post] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id as string), eq(posts.user_id, req.user.id)))
    .limit(1);

  if (!post) {
    logger.warn({ module: "user", controller: "post_v1", subController: "deletePost", userId: req.user.id, postId: id }, "post not found");
    return res.status(404).json({ success: false, msg: "Post not found" });
  }

  await db.delete(posts).where(eq(posts.id, id as string));
  logger.info({ module: "user", controller: "post_v1", subController: "deletePost", userId: req.user.id, postId: id }, "v1 post deleted");

  return res.json({ success: true, msg: "Post deleted" });
};

export const generateManualPost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "post_v1", subController: "generateManualPost" }, "unauthorized generateManualPost attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { topicId } = req.body;

  const [topicData] = await db
    .select()
    .from(topics)
    .where(and(eq(topics.id, topicId), eq(topics.user_id, req.user.id)));

  if (!topicData) {
    logger.warn({ module: "user", controller: "post_v1", subController: "generateManualPost", userId: req.user.id, topicId }, "topic not found");
    return res.status(404).json({
      success: false,
      msg: "No topics found",
    });
  }

  const [apiKey] = await db
    .select()
    .from(keys)
    .where(eq(keys.user_id, req.user.id));

  if (!apiKey) {
    logger.warn({ module: "user", controller: "post_v1", subController: "generateManualPost", userId: req.user.id }, "api keys not found");
    return res.status(404).json({
      success: false,
      msg: "No keys found",
    });
  }

  let content: string;
  try {
    content = await generateContent(
      topicData.topic_name, 1, apiKey.ai_key_provider, apiKey.ai_api_key, req.user.id, apiKey.model_name,
    );
  } catch (error) {
    if (!(error instanceof ModelError)) throw error;
    return res.status(error.status).json({ success: false, msg: error.message });
  }

  logger.info({ module: "user", controller: "post_v1", subController: "generateManualPost", userId: req.user.id, topicId }, "manual v1 post content generated");

  return res.status(200).json({
    success : false,
    content,
    msg : "Content generated"
  })
};

export const manualPublish = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "post_v1", subController: "manualPublish" }, "unauthorized manualPublish attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

 const {content, topicId} = req.body

 const [savedPost] = await db
 .insert(posts)
 .values({
  user_id : req.user.id,
  topic_id : topicId,
  content,
  status : "pending",
  updated_at : new Date(),
 })
 .returning()

  logger.info({ module: "user", controller: "post_v1", subController: "manualPublish", userId: req.user.id, postId: savedPost?.id, topicId }, "v1 manual post saved as draft");

  return res.status(201).json({
    success : false,
    msg : "Post saved as draft",
    data : {
      id : savedPost?.id,
      content : savedPost?.content,
      status : savedPost?.status,
      topicId : savedPost?.topic_id,
      createdAt : savedPost?.created_at,
      postedAt : savedPost?.posted_at
    }
  })
};
