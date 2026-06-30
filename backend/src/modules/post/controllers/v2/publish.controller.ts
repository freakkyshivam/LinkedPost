import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import {
  posts_v2,
} from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";
 
import { publishToLinkedIn } from "../../../automation/service/linkedin/publish.service.js";
 


export const publishPost = async (req: Request, res: Response) => {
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
      msg: "Unauthorized",
    });
  }
 

  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(and(eq(posts_v2.id, postId as string), eq(posts_v2.user_id, user_id)));

  if (!postData) {
    return res.status(400).json({
      success: false,
      msg: "Post data not found ",
    });
  }

  if (postData.status === "published") {
    return res.status(400).json({
      success: false,
      msg: "Post already published",
    });
  }

  const content = postData.edited_content ?? postData.generated_content;

  const data = await publishToLinkedIn(user_id, content);

  await db.update(posts_v2).set({
    published_content: content,
    published_at: new Date(),
    linkedin_post_urn: data.id,
    status:"published",
    updated_at: new Date(),
  }).where(eq(posts_v2.id, postId as string));

  const postUrl = `https://www.linkedin.com/feed/update/${data.id}`;

  return res.status(201).json({
    success: true,
    msg: "Post published on linkedin",
    postUrl,
  });
};