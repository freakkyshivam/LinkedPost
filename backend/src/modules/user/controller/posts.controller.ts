
import type { Request, Response } from "express";

export const getAllPost = async(req:Request, res : Response):Promise<void>=>{
    try {
        const user = (req.session as any).user;

        if(!user.id){
             res.status(401).json({
                success : false,
                msg : "Unauthorized"
            })
            return;
        }
    } catch (error) {
        console.error("Get all post error ", error);
        res.status(500).json({
            success : false,
            msg : 'Internal server error'
        })
    }
}