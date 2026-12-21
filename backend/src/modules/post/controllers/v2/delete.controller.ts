import type { Request, Response } from "express";
import { z } from "zod";
import logger from "../../../../shared/logger/logger.js";

import { deletePostService, PostDeleteError } from "../../services/post.service.js";

// delete post from linkedin and soft delete from db

export const deletePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({module : "post", controller : "post_delete" }, "user id is missing in post delete route or user is unauthorized")
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!z.uuid().safeParse(postId).success) {
    return res.status(400).json({ success: false, msg: "Invalid post ID." });
  }
  try {
    await deletePostService(postId as string, user_id);
  } catch (error) {
    if (!(error instanceof PostDeleteError)) throw error;
    return res.status(error.status).json({ success: false, msg: error.message });
  }

  logger.info({module : "post", controller : "post_delete", userId : user_id, postId : postId}, "post deleted successfully")
  return res.status(200).json({
    success: true,
    msg: "Post is deleted",
  });
};
