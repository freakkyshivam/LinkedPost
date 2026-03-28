 import type {NextFunction, Request, Response} from 'express';
 import jwt, { type JwtPayload } from 'jsonwebtoken';
import { env } from '../../config/env.js';

 export const requireToken = async (req : Request, res : Response, next : NextFunction)=>{
    try {
         const token = req?.cookies?.access_token;
    if(!token){
        return res.status(401).json({
            success : false,
            msg : "Token is missing"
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