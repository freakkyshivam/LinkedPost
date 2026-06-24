import type { Request,Response } from "express";
import { user_profile } from "../../../../db/index.js";
import db from "../../../../db/db.js";
export const onboarding = async(req : Request,res : Response)=>{

    const user_id = req.user?.id;

    if(!user_id){
        return res.status(401).json({
            success : false,
            msg : 'Unauthorized'
        })
    }

    const {role, focus, goal} = req.body;

    if(!role || !focus || !goal){
        return res.status(400).json({
            success : false,
            msg : "Invalid data, Please fill all details...!"
        })
    }

    await db.insert(user_profile).values({
        role,
        focus,
        goal,
        user_id
    })

    return res.status(201).json({
        success : true,
        msg : "Onboarding profile is completed"
    })
}