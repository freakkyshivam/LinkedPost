import type { Request, Response } from "express";
import { topicValidators } from "../../../../shared/validators/v1/topic.validator.js";
import db from "../../../../db/db.js";
import { topics } from "../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import logger from "../../../../shared/logger/logger.js";
export const addTopic= async(req:Request, res : Response):Promise<void>=>{
    try {
        
        const user = req?.user;

        if(!user?.id){
            logger.warn({ module: "user", controller: "topic_v1", subController: "addTopic" }, "unauthorized addTopic attempt");
            res.status(401).json({
                success : false,
                msg : "Unauthorized : this action is not allow"
            })
            return ;
        }
        
        const validationResult = await topicValidators.safeParseAsync(req.body);
            
        if(!validationResult.success){
            logger.warn({ module: "user", controller: "topic_v1", subController: "addTopic", userId: user.id }, "topic validation failed");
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
           logger.error({ module: "user", controller: "topic_v1", subController: "addTopic", userId: user.id }, "topic insert returned no data");
           res.status(500).json({ success: false, msg: "Topic insert in database failed" });
           return;
        }

        logger.info({ module: "user", controller: "topic_v1", subController: "addTopic", userId: user.id, topicName: result.topic_name }, "topic created successfully");
        
        res.status(201).json({
            success : true,
            msg : `Topic ${result.topic_name} created successfully`
        })
        return;

    } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        logger.error({ module: "user", controller: "topic_v1", subController: "addTopic", userId: req?.user?.id, err: err.message, stack: err.stack }, "topic add error");
        res.status(500).json({
            success : false,
            msg : "Internal server error"
        })
    }
}


export const getAllTopics = async (req : Request, res : Response)=>{
    try {
        
        if(!req?.user?.id){
            logger.warn({ module: "user", controller: "topic_v1", subController: "getAllTopics" }, "unauthorized getAllTopics attempt");
            return res.status(401).json({
                success : false,
                msg : "Unauthorized"
            })
        }

        const results = await db.select().from(topics).where(eq(topics.user_id, req.user.id));

        logger.info({ module: "user", controller: "topic_v1", subController: "getAllTopics", userId: req.user.id, count: results.length }, "fetched user topics");

        if(results.length === 0){
            return res.status(200).json([])
        }
        return res.status(200).json(
            results
        )
    } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        logger.error({ module: "user", controller: "topic_v1", subController: "getAllTopics", userId: req?.user?.id, err: err.message, stack: err.stack }, "topic fetch error");
        res.status(500).json({
            success : false,
            msg : "Internal server error"
        })
    }
}

export const deleteTopic = async (req : Request, res : Response)=>{
    try {
        if(!req?.user?.id){
            logger.warn({ module: "user", controller: "topic_v1", subController: "deleteTopic" }, "unauthorized deleteTopic attempt");
            return res.status(401).json({
                success : false,
                msg : "Unauthorized"
            })
        }

        const {id} = req.params;

        if(!id){
            logger.warn({ module: "user", controller: "topic_v1", subController: "deleteTopic", userId: req.user.id }, "topic id is missing");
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
        logger.info({ module: "user", controller: "topic_v1", subController: "deleteTopic", userId: req.user.id, topicId: id }, "topic deleted");
        return res.status(200).json({
            success : true,
            msg : "Topic deleted"
        })
    } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        logger.error({ module: "user", controller: "topic_v1", subController: "deleteTopic", userId: req?.user?.id, err: err.message, stack: err.stack }, "topic delete error");
        res.status(500).json({
            success : false,
            msg : "Internal server error"
        })
    }
}