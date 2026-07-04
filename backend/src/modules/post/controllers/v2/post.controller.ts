import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2 } from "../../../../db/index.js";
import { and, desc, eq, isNull } from "drizzle-orm";

// create manual post
export const createPost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { content } = req.body;

  if (!content) {
    return res.status(400).json({
      success: false,
      msg: "Content is required",
    });
  }

  const [savedPost] = await db
    .insert(posts_v2)
    .values({
      user_id,
      generated_content: content,
      status: "draft",
    })
    .returning();

  return res.status(201).json({
    success: true,
    result: savedPost,
  });
};

// get all posts of users
export const getAllPosts = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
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
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!postId) {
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
    return res.status(404).json({
      success: false,
      msg: "Post not found, may be post are deleted",
    });
  }

  return res.status(200).json({
    success: true,
    result: post,
  });
};
