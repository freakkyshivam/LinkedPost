import type { Request, Response } from "express";
import { posts } from "../../../db/index.js";
import db from "../../../db/db.js";
import { and, eq } from "drizzle-orm";

export const getAllPosts = async(req:Request, res:Response)=>{

    if(!req.user?.id){
        return res.status(401).json({
            success : false,
            msg : 'Unauthorized'
        })
    }

    const result = await db.select().from(posts).where(eq(posts.user_id, req.user.id)).limit(20)

    return res.status(200).json({
        success : true,
        result 
    })
}

export const getPost = async(req:Request, res:Response)=>{

    if(!req.user?.id){
        return res.status(401).json({
            success : false,
            msg : 'Unauthorized'
        })
    }

        const id = req.params['id'] as string

    const result = await db.select().from(posts).where(
        and(
        eq(posts.user_id, req.user.id),
        eq(posts.id, id)
        )
    )

    return res.status(200).json({
        success : true,
        result 
    })
}