import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2 } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import logger from "../../../../shared/logger/logger.js";

import { deletePostService } from "../../services/post.service.js";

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

  if (!postId) {    
    logger.error({module : 'post', controller : "post_delete", userId : user_id}, "post id is missing")
    return res.status(400).json({
      success: false,
      msg: "Post id is required for delete the post",
    });
  }

   logger.info({module : "post", controller : "post_delete", userId : user_id, postId : postId}, "post delete route called")
  await deletePostService(postId as string, user_id);


  logger.info({module : "post", controller : "post_delete", userId : user_id, postId : postId}, "post deleted successfully")
  return res.status(200).json({
    success: true,
    msg: "Post is deleted",
  });
};
