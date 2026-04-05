import type { Request, Response } from "express";
import { posts } from "../../../db/index.js";
import db from "../../../db/db.js";
import { eq } from "drizzle-orm";

export const getAllPosts = async(req:Request, res:Response)=>{

    if(!req.user?.id){
        return res.status(401).json({
            success : false,
            msg : 'Unauthorized'
        })
    }

    const result = await db.select().from(posts).where(eq(posts.user_id, req.user.id))

    return res.status(200).json({
        success : true,
        result 
    })
}