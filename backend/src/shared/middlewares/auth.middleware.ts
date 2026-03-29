 import type {NextFunction, Request, Response} from 'express';
 import jwt, { type JwtPayload } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import db from '../../db/db.js';
import { sessions } from '../../db/index.js';
import { eq } from 'drizzle-orm';

 export const requireToken = async (req : Request, res : Response, next : NextFunction)=>{
    try {
         const token = req?.cookies?.access_token;
    if(!token){
        return res.status(401).json({
            success : false,
            msg : "Token is missing"
        })
    }
    
    const {sid} = req.cookies;

    if(!sid){
        return res.status(401).json({
            success : false,
            msg : "Session id is missing"
        })
    }

    const [session] = await db.select().from(sessions).where(eq(sessions.sid, sid));

    if(!session){
        return res.status(401).json({
            success : false,
            msg : "Np session found"
        })
    }

    if(session.expires_at < new Date()){
        return res.status(401).json({
            success:false,
            msg : "Session id is expired"
        })
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

    req.user = decoded as { id: string; email: string; iat: number; exp: number };

    next();

    }  catch (error) {
  if (error instanceof jwt.TokenExpiredError) {
    return res.status(401).json({ success: false, msg: "Token expired" });
  }
  if (error instanceof jwt.JsonWebTokenError) {
    return res.status(401).json({ success: false, msg: "Invalid token" });
  }
  return res.status(500).json({ success: false, msg: "Internal server error" });
}
   
 }