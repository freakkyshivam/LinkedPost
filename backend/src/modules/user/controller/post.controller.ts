import type { Request, Response } from "express";
import { posts, topics } from "../../../db/index.js";
import db from "../../../db/db.js";
import { and, eq, sql } from "drizzle-orm";

import { publishToLinkedIn } from "../../automation/service/linkedin/publish.service.js";

export const getAllPosts = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const result = await db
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
    .orderBy(posts.created_at);

  return res.json({ success: true, data: result });
};

export const getPost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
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
    return res.status(404).json({ success: false, msg: "Post not found" });
  }

  return res.json({ success: true, data: post });
};

export const manualPublish = async (req: Request, res: Response) => {
  if (!req.user?.id) {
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
    return res.status(404).json({ success: false, msg: "Post not found" });
  }

  // only allow publishing pending or failed posts
  if (post.status === "completed") {
    return res.status(400).json({
      success: false,
      msg: "Post already published",
    });
  }

  // publish to LinkedIn
  await publishToLinkedIn({
    userId: req.user.id,
    content: post.content,
  });

  // update post status
  await db
    .update(posts)
    .set({
      status: "completed",
      posted_at: new Date(),
    })
    .where(eq(posts.id, id as string));

  // increment post_count on topic
  if (post.topic_id) {
    await db
      .update(topics)
      .set({ post_count: sql`${topics.post_count} + 1` })
      .where(eq(topics.id, post.topic_id));
  }

  return res.json({ success: true, msg: "Post published successfully" });
};

//  Delete Post
export const deletePost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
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
    return res.status(404).json({ success: false, msg: "Post not found" });
  }

  await db.delete(posts).where(eq(posts.id, id as string));

  return res.json({ success: true, msg: "Post deleted" });
};
