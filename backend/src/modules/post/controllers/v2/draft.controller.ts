// token based edit draft with expiry
// edit draft for only particular post which is assign to particular token

import type { Request, Response } from "express";
import { draft_tokens, posts_v2 } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import {
  hashDraftToken,
  validateDraftToken,
} from "../../services/token.service.js";
import { publishToLinkedIn } from "../../../automation/services/linkedin-publish.service.js";
import logger from "../../../../shared/logger/logger.js";
import { log } from "node:console";

// get draft for frontend view
export const getDraft = async (req: Request, res: Response) => {
  const { token } = req.params;

  if (!token || token?.length == 0) {
    logger.error({module : "post", controller : "post_draft"}, "token is missing in getDraft")
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  let postId: string;
  try {
    postId = await validateDraftToken(token as string);
  } catch (err: any) {
    if (err.message === "TOKEN_EXPIRED"){
            logger.error({module : "post", controller : "post_draft", subController : "getDraft"}, "TOKEN_EXPIRED")
      return res.status(401).json({ success: false, msg: "Token expired" });
    }

    if (err.message === "TOKEN_USED"){
      logger.error({module : "post", controller : "post_draft", subController : "getDraft"}, "TOKEN_USED")
      return res
        .status(401)
        .json({ success: false, msg: "Token already used" });
    }
        
    logger.error({module : "post", controller : "post_draft", subController : "getDraft"}, "unauthorized")
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(eq(posts_v2.id, postId));

  if (!postData) {
    logger.error({module : "post", controller : "post_draft", subController : "getDraft", postId} ,"post data is not found")
    return res.status(400).json({
      success: false,
      msg: "Draft post not found",
    });
  }

  logger.info({module : "post", controller : "post_draft", subController : "getDraft", postId}, "getDrarft successfully fetched")
  return res.status(200).json({
    success: true,
    result: postData,
  });
};

// update draft (only content )
export const updateDraftViaToken = async (req: Request, res: Response) => {
  const { token } = req.params;

  if (!token || !token.length) {
    logger.error({module : "post", controller : "post_draft", subController : "updateDraftViaToken"}, "token is missing")
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  let postId: string;
  try {
    postId = await validateDraftToken(token as string);
  } catch (err: any) {
    if (err.message === "TOKEN_EXPIRED"){
            logger.error({module : "post", controller : "post_draft", subController : "updateDraftViaToken"}, "TOKEN_EXPIRED");
            return res.status(401).json({ success: false, msg: "Token expired" });
    }

    if (err.message === "TOKEN_USED"){
      logger.error({module : "post", controller : "post_draft", subController : "updateDraftViaToken"}, "TOKEN_USED")
       return res
        .status(401)
        .json({ success: false, msg: "Token already used" });

    }
    logger.error({module : "post", controller : "post_draft", subController : "updateDraftViaToken"}, "unauthorized or wrong token")
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  const { edited_content } = req.body;

  if (!edited_content) {
    logger.error({module : "post", controller:"post_draft", subController : "updateDrfatViaToken"}, "edited content is missing")
    logger.error
    return res.status(400).json({
      success: false,
      msg: "Content is required",
    });
  }

  const [postData] = await db
    .update(posts_v2)
    .set({
      edited_content,
      updated_at: new Date(),
    })
    .where(eq(posts_v2.id, postId as string))
    .returning();

    logger.info({module : "post", controller : "post_draft", subController : "updateDraftViaToken"}, "draft content successfully edited")

  return res.status(200).json({
    success: true,
    msg: "Content is edited",
    result: postData,
  });
};

// publish draft on linkedin via token
export const publishDraftViaToken = async (req: Request, res: Response) => {
  const { token } = req.params;

  if (!token || !token.length) {
    logger.error({module : "post", controller : "post_draft", subController : "publishDraftViaToken"}, "token is missing")
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  let postId: string;
  try {
    postId = await validateDraftToken(token as string);
  } catch (err: any) {
    if (err.message === "TOKEN_EXPIRED"){
      logger.error({module : "post", controller : "post_draft", subController : "publishDraftViaToken"}, "TOKEN_EXPIRED")
            return res.status(401).json({ success: false, msg: "Token expired" });
    }

    if (err.message === "TOKEN_USED"){
      logger.error({module : "post", controller : "post_draft", subController : "publishDraftViaToken"}, "TOKEN_USED")
      return res
        .status(401)
        .json({ success: false, msg: "Token already used" });
    }

    logger.error({module : "post", controller : "post_draft", subController : 'publishDraftViaToken'}, "unauthorized or wrong token")
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }

  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(eq(posts_v2.id, postId as string));

  if (!postData) {
    logger.error({module : "post", controller : "post_draft", subController : 'publishDraftViaToken', postId}, "post data not found")
    return res.status(400).json({
      success: false,
      msg: "Post data not found",
    });
  }

  const content = postData.edited_content ?? postData.generated_content;

  let postUrn : string;
  try {
    const data = await publishToLinkedIn(postData.user_id, content);
    postUrn = data.id
  } catch (error : any) {
    logger.error({module : "post", controller : "post_draft", subController : "publishDraftViaToken", err : error.message, stack : error.stack}, "error to post publish on linkedin")
  }
  

  try {
      await db
    .update(posts_v2)
    .set({
      status: "published",
      published_content: content,
      updated_at: new Date(),
    })
    .where(eq(posts_v2.id, postId));
  } catch (error : any) {
    logger.error({module : "post", controller : "post_draft", subSontroller : "publishDraftViaToken", err : error.message, stack : error.stack}, "post status chnaged to published error in database")
  }



  const tokenHash = hashDraftToken(token as string);

  try {
      await db
    .update(draft_tokens)
    .set({
      used: true,
      used_at: new Date(),
      updated_at: new Date(),
    })
    .where(eq(draft_tokens.token_hash, tokenHash));
  } catch (error : any) {
    logger.error({module : "post", controller : "post_draft", subSontroller : "publishDraftViaToken", err : error.message, stack : error.stack}, "token status used upadate error in db")
  }


  logger.info({module : "post", controller : "post_draft", subController : "publishDraftViaToken"}, "post publish via token is successfully")
  return res.status(201).json({
    success: true,
    msg: "Content is successfully published on linkedin",
    post_url: postUrn!,
  });
};
