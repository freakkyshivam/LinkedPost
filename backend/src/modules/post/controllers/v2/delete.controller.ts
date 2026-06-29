
import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import {
  linkedinTokens,
  posts_v2,
  users,
} from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";
import axios from "axios";
import { decrypt } from "../../../../shared/utils/encrypt-decrypt-key.js";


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

  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(
      and(
        eq(posts_v2.id, postId as string),
        isNull(posts_v2.deleted_at),
      ),
    );

  if (!postData) {
    return res.status(400).json({
      success: false,

      msg: "Post not found or post already deleted",
    });
  }

  //   get stored token
  const [tokenRow] = await db
    .select()
    .from(linkedinTokens)
    .where(eq(linkedinTokens.user_id, user_id))
    .limit(1);

  if (!tokenRow) {
    throw new Error("No LinkedIn token found — user must connect LinkedIn");
  }

  if (tokenRow.expires_at < new Date()) {
    throw new Error("LinkedIn token expired — user must reconnect LinkedIn");
  }

  //   get linkedin_id from users table
  const [user] = await db
    .select({ linkedin_id: users.linkedin_id })
    .from(users)
    .where(eq(users.id, user_id))
    .limit(1);

  if (!user?.linkedin_id) {
    throw new Error("No LinkedIn ID found for user");
  }

  //  decrypt token
  const accessToken = decrypt(tokenRow.access_token, user_id);

  const encodedUrn = encodeURIComponent(postData.linkedin_post_urn!);

  await axios.delete(`https://api.linkedin.com/rest/posts/${encodedUrn}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "LinkedIn-Version": "202506",
      "X-Restli-Protocol-Version": "2.0.0",
    },
  });

  await db.update(posts_v2).set({
    status: "deleted",
    deleted_at: new Date(),
    updated_at: new Date(),
  });

  return res.status(200).json({
    success: true,
    msg: "Post is deleted",
  });
};
