import type { Request, Response } from "express";
import { topicValidators } from "../../../shared/validators/topic.validator.js";
import db from "../../../db/db.js";
import { topics } from "../../../db/index.js";
import { and, eq } from "drizzle-orm";
export const addTopic= async(req:Request, res : Response):Promise<void>=>{
    try {
        
        const user = req?.user;

        if(!user?.id){
            res.status(401).json({
                success : false,
                msg : "Unauthorized : this action is not allow"
            })
            return ;
        }
        
        const validationResult = await topicValidators.safeParseAsync(req.body);
            
        if(!validationResult.success){
         
            
            res.status(400).json({
                success : false,
                msg : validationResult.error.message
            })
            return;
        }

        const {topic_name, expiry_till} = validationResult.data;

        const seriesName = `#${expiry_till}${topic_name.replace(/\s+/g, "")}`

      const [result] =  await db.insert(topics).values({
            topic_name,
            series_name:seriesName,
            expiry_till : new Date(Date.now() + 24 * 60 * 60 * 1000 * expiry_till), 
            user_id : user?.id,
            updated_at : new Date()
        }).returning({
            topic_name : topics.topic_name
        })

        if(!result){
            res.status(204).json({
                success : false,
                msg : "Topic insert in database failed"
            })
            return;
        }

        console.log(`Topic ${result.topic_name} created successfully`);
        
        res.status(201).json({
            success : true,
            msg : `Topic ${result.topic_name} created successfully`
        })
        return;

    } catch (error) {
        console.error("Topic add error ", error);
        res.status(500).json({
            success : false,
            msg : "Internal server error"
        })
    }
}


export const getAllTopics = async (req : Request, res : Response)=>{
    try {
        
        if(!req?.user?.id){
            
            return res.status(401).json({
                success : false,
                msg : "Unauthorized"
            })
        }

        const results = await db.select().from(topics).where(eq(topics.user_id, req.user.id));

        if(!results){
            return res.status(204).json({
                success : false,
                msg : "No topics found"
            })
        }
        return res.status(200).json(
            results
        )
    } catch (error) {
        console.error("Topic fetch error ", error);
        res.status(500).json({
            success : false,
            msg : "Internal server error"
        })
    }
}

export const deleteTopic = async (req : Request, res : Response)=>{
    try {
        if(!req?.user?.id){
            return res.status(401).json({
                success : false,
                msg : "Unauthorized"
            })
        }

        const {id} = req.params;

        if(!id){
            return res.status(400).json({
                success : false,
                msg : "Topic id is required"
            })
        }

        await db.delete(topics)
        .where(
            and(
                eq(topics.user_id,req.user.id), 
                eq(topics.id, id as string)
            ));
        return res.status(200).json({
            success : false,
            msg : "Topic deleted"
        })
    } catch (error) {
        console.error("Topic delete error ", error);
        res.status(500).json({
            success : false,
            msg : "Internal server error"
        })
    }
}