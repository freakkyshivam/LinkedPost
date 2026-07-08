import type { Request, Response } from "express";
 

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

  return res.status(201).json({
    success: true,
    content: data.content,
  });
};
