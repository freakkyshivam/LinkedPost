// token based edit draft with expiry
// edit draft for only particular post which is assign to particular token

import type { Request, Response } from "express";
import { draft_tokens, posts_v2 } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import crypto from 'node:crypto'

export const getDraft = async (req: Request, res: Response) => {
  const { token } = req.params;

  if (!token || token?.length == 0) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const tokenHash = crypto.createHash('sha256').update(token as string) .digest('hex')

  const [tokenData] = await db
    .select()
    .from(draft_tokens)
    .where(eq(draft_tokens.token_hash, tokenHash));

  if (!tokenData) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  if (new Date() > tokenData?.expires_at) {
    return res.status(401).json({
      success: false,
      msg: "Token is expired",
    });
  }

  if (tokenData.used) {
    return res.status(401).json({ success: false, msg: "Token already used" });
}

  const [postData] = await db.select().from(posts_v2).where(eq(posts_v2.id, tokenData.post_id));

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
