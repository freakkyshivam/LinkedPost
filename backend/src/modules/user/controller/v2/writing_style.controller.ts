import  type{ Request, Response } from "express";
import {  writing_style } from "../../../../db/schema/writing_style_schema.js";
import db from "../../../../db/db.js";
import redis from "../../../../config/redis.js";
import { eq } from "drizzle-orm";
import { writingStyleValidator } from "../../../../shared/validators/v2/writing_style.validator.js";


// get user writing style 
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
            success : true,
            result : JSON.parse(cacheRes)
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

 // update user writing style
 export const updateWritingStyle = async (req : Request, res : Response)=>{
    const user_id = req.user?.id;

    if(!user_id){
        return res.status(401).json({
            success : false,
            msg : "Unauthorized"
        })
    }

    const validationResult = await writingStyleValidator.safeParseAsync(req.body);

    if(validationResult.error){
        return res.status(400).json({
            success : false,
            msg : validationResult.error.flatten().fieldErrors
        })
    }

    const {tone, post_length, post_language, emoji_enabled, hashtag_enabled} = validationResult.data;

    const updateData : any = {};

    if(tone) updateData.tone = tone;
    if(post_length) updateData.post_length = post_length;
    if(post_language) updateData.post_language = post_language;
    if(emoji_enabled !== undefined) updateData.emoji_enabled = emoji_enabled;
    if(hashtag_enabled !== undefined) updateData.hashtag_enabled = hashtag_enabled;

    await db.update(writing_style).set({
        ...updateData,
        updated_at : new Date()
    }).where(eq(writing_style.user_id, user_id))

    const cacheKey = `user:writing-style:${user_id}`;
    await redis.del(cacheKey);
    
    return res.status(200).json({
        success : true,
        msg : "Writing style updated"
    })

 }