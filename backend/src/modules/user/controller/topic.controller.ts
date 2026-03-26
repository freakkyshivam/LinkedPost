import type { Request, Response } from "express";
import { topicValidators } from "../../../shared/validators/topic.validator.js";
import db from "../../../db/db.js";
import { topics } from "../../../db/index.js";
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
        console.log(validationResult);
        
        if(!validationResult.success){
            console.log(validationResult.error);
            
            res.status(400).json({
                success : false,
                msg : validationResult.error.message
            })
            return;
        }

        const {topic_name, expiry_till} = validationResult.data;

      const [result] =  await db.insert(topics).values({
            topic_name,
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
            msg : "Topic add error"
        })
    }
}