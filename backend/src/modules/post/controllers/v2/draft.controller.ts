// token based edit draft with expiry
// edit draft for only particular post which is assign to particular token

import type { Request, Response } from "express";
import { draft_tokens, posts_v2 } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import { hashDraftToken, validateDraftToken } from "../../service/token.service.js";
import { publishToLinkedIn } from "../../../automation/service/linkedin/publish.service.js";

// get draft for frontend view
export const getDraft = async (req: Request, res: Response) => {
  const { token } = req.params;

  if (!token || token?.length == 0) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

 const postId = await validateDraftToken(token as string, res);

  const [postData] = await db.select().from(posts_v2).where(eq(posts_v2.id, postId as string));

  if(!postData){
    return res.status(400).json({
        success : false,
        msg :"Draft post not found"
    })
  }

  return res.status(200).json({
    success : true,
    result : postData
  })

};


// update draft (only content )
export const updateDraftViaToken = async (req : Request, res : Response)=>{

    const {token} = req.params;

    if(!token || !token.length){
      return res.status(401).json({
        success : false,
        msg : "Unauthorized"
      })
    }

    const postId = await validateDraftToken(token as string, res);

    const {edited_content} = req.body;

    if(!edited_content){
      return res.status(400).json({
        success : false,
        msg : "Content is required"
      })
    }


    const [postData] = await db.update(posts_v2).set({
      edited_content,
      updated_at : new Date()
    }).where(eq(posts_v2.id, postId as string))
    .returning();

    return res.status(200).json({
      success : false,
      msg : "Content is edited",
      result : postData
    })
}

// publish draft on linkedin via token
export const publishDraftViaToken = async (req : Request, res : Response)=>{
     const {token} = req.params;

    if(!token || !token.length){
      return res.status(401).json({
        success : false,
        msg : "Unauthorized"
      })
    }

    const postId = await validateDraftToken(token as string, res);

    const [postData] = await db.select().from(posts_v2).where(eq(posts_v2.id, postId as string));

    if(!postData){
      return res.status(400).json({
        success : false,
        msg : "Post data not found"
      })
    }

    const content = postData.edited_content ?? postData.generated_content;

    const data = await publishToLinkedIn(postData.user_id, content);

    await db.update(posts_v2).set({
      status : "published",
      published_content : content,
      updated_at : new Date()
    })

    const tokenHash = hashDraftToken(token as string);

    await db.update(draft_tokens).set({
      used : true,
      used_at : new Date(),
      updated_at : new Date(),
    }).where(eq(draft_tokens.token_hash, tokenHash))

    return res.status(201).json({
      success : true,
      msg : "Content is successfully published on linkedin",
      post_url : data.id
    })
}