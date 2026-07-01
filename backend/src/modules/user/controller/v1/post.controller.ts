import type { Request, Response } from "express";
import { keys, posts, topics, users } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { and, asc, desc, eq, sql, count } from "drizzle-orm";

import { publishToLinkedIn } from "../../../automation/service/linkedin/publish.service.js";
import { emailQueue } from "../../../notifications/queue/v1/queue.js";
import { generateContent } from "../../../automation/service/ai/service/v1/content-generation.service.js";
import { success } from "zod";

export const getAllPosts = async (req: Request, res: Response) => {
  if (!req.user?.id) {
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
  return res.json({
    success: true,
    data: result,
    page,
    totalPages: Math.ceil(totalCount / limit),
  });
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

export const publishPost = async (req: Request, res: Response) => {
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
  if (post.status === "posted") {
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
      return res.status(404).json({ success: false, msg: "User not found" });
    }
    const postUrl = `https://www.linkedin.com/feed/update/${data.id}`;
    await emailQueue.add("post_success", {
      type: "post_success",
      to: user.email,
      name: user.name,
      topicName: topicData?.topicName,
      contentPreview: postData?.content,
      publishedAt: new Date().toLocaleDateString(),
      postUrl: postUrl,
    });
    return res.json({ success: true, msg: "Post published successfully" });
  } catch (error: any) {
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

export const generateManualPost = async (req: Request, res: Response) => {
  if (!req.user?.id) {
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
    return res.status(404).json({
      success: false,
      msg: "No keys found",
    });
  }

  const content = await generateContent(
    topicData.topic_name,
    1,
    apiKey.ai_key_provider,
    apiKey.ai_api_key,
    req.user.id,
  );

  return res.status(200).json({
    success : false,
    content,
    msg : "Content generated"
  })
};

export const manualPublish = async (req: Request, res: Response) => {
  if (!req.user?.id) {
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
