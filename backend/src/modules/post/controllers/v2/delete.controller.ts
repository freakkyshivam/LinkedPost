import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2 } from "../../../../db/index.js";
import { eq } from "drizzle-orm";

import { deletePostService } from "../../service/post.service.js";

// delete post from linkedin and soft delete from db

export const deletePost = async (req: Request, res: Response) => {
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
      msg: "Post id is required for delete the post",
    });
  }

  await deletePostService(postId as string, user_id);

  await db
    .update(posts_v2)
    .set({
      status: "deleted",
      deleted_at: new Date(),
      updated_at: new Date(),
    })
    .where(eq(posts_v2.id, postId as string));

  return res.status(200).json({
    success: true,
    msg: "Post is deleted",
  });
};
