import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2 } from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";

// get all posts of users
export const getAllPosts = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const posts = await db
    .select()
    .from(posts_v2)
    .where(and(eq(posts_v2.user_id, user_id), isNull(posts_v2.deleted_at)));

    if(posts.length === 0){
        return res.status(404).json({
            success : false,
            msg : "No post found"
        })
    }

    return res.status(200).json({
        success : true,
        result : posts
    })
};

// get single posts by id and user-id
export const getPostsByIdAndUserId = async(req : Request, res : Response)=>{
    const user_id = req.user?.id;

    if(!user_id){
        return res.status(401).json({
            success : false,
            msg : "Unauthorized"
        })
    }

    const {postId} = req.params ;

    if(!postId){
        return res.status(400).json({
            success : false,
            msg : "Post id is required"
        })
    }

    const [post] = await db.select().from(posts_v2).where(and(
        eq(posts_v2.user_id, user_id),
        eq(posts_v2.id, postId as string),
        isNull(posts_v2.deleted_at)
    ));

    if(!post){
        return res.status(404).json({
            success : false,
            msg : "Post not found, may be post are deleted"
        })
    }

    return res.status(200).json({
        success : true,
        result : post
    })
}
