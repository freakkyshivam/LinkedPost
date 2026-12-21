// token based edit draft with expiry
// edit draft for only particular post which is assign to particular token

import type { Request, Response } from "express";
import { posts_v2 } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import {
  hashDraftToken,
  validateDraftToken,
} from "../../services/token.service.js";
import { publishStoredPost } from "../../services/post.service.js";
import logger from "../../../../shared/logger/logger.js";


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

  let result;
  try {
    result = await publishStoredPost(postId, { draftTokenHash: hashDraftToken(token as string) });
  } catch {
    logger.error({ postId }, "Review publication failed");
    return res.status(502).json({ success: false, msg: "Could not confirm publication. Check LinkedIn before retrying." });
  }
  if (!result) return res.status(409).json({ success: false, msg: "Draft is no longer available." });
  return res.status(201).json({
    success: true,
    msg: "Content is successfully published on linkedin",
    post_url: result.data.id,
  });
};
