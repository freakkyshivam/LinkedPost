import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2 } from "../../../../db/index.js";

import { generatePostContent } from "../../service/post.service.js";

// generate post and  save into draft
export const generatePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const data = await generatePostContent(user_id);

  const [savedPost] = await db
    .insert(posts_v2)
    .values({
      user_id,
      generated_content: data.content,
    })
    .returning();

  return res.status(201).json({
    success: true,
    post_id: savedPost?.id,
    content: data.content,
  });
};
