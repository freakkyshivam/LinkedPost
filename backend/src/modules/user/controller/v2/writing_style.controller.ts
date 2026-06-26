import  type{ Request, Response } from "express";
import {  writing_style } from "../../../../db/schema/writing_style_schema.js";
import db from "../../../../db/db.js";
import redis from "../../../../config/redis.js";
import { eq } from "drizzle-orm";



 export const getUserWritingStyle = async(req : Request, res : Response)=>{
    const user_id =  req.user?.id;

    if(!user_id){
        return res.status(401).json({
            success : false,
            msg : "Unauthorized"
        })
    }

    const cacheKey = `user:writing-style:${user_id}`;

    const  cacheRes = await redis.get(cacheKey);

    if(cacheRes){
        return res.status(200).json({
            success : false,
            result : cacheRes
        })
    }

    const [result] = await db.select().from(writing_style).where(eq(writing_style.user_id, user_id));

    if(!result){
        return res.status(404).json({
            success : false,
            msg : "User writing style are not found"
        })
    }

    
    redis.set(cacheKey, JSON.stringify(result), 'EX', 300)

    return res.status(200).json({
        success : true,
        result
    })
 }