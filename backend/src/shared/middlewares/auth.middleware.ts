 import type {NextFunction, Request, Response} from 'express';
import jwt from 'jsonwebtoken';
import { validSession } from '../../modules/auth/utils/auth.utils.js';
import { env } from '../../config/env.js';
import db from '../../db/db.js';
import { sessions } from '../../db/index.js';
import { eq } from 'drizzle-orm';
import logger from '../logger/logger.js';

 export const requireToken = async (req : Request, res : Response, next : NextFunction)=>{
    try {
         const token = req?.cookies?.access_token;
    if(!token){
        logger.warn({ module: 'shared', middleware: 'requireToken', path: req.originalUrl }, 'access token cookie missing');
        return res.status(401).json({
            success : false,
            msg : "Token is missing"
        })
    }
    
    const {sid} = req.cookies;

    if(!sid){
        logger.warn({ module: 'shared', middleware: 'requireToken', path: req.originalUrl }, 'session id cookie missing');
        return res.status(401).json({
            success : false,
            msg : "Session id is missing"
        })
    }

    const [session] = await db.select().from(sessions).where(eq(sessions.sid, sid));

    if(!session){
        logger.warn({ module: 'shared', middleware: 'requireToken', path: req.originalUrl }, 'session not found');
        return res.status(401).json({
            success : false,
            msg : "No session found"
        })
    }

    if(!validSession(session)){
        logger.warn({ module: 'shared', middleware: 'requireToken', userId: session.user_id }, 'session expired');
        return res.status(401).json({
            success:false,
            msg : "Session id is expired"
        })
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

    if (typeof decoded === "string" || decoded.id !== session.user_id) {
      return res.status(401).json({ success: false, msg: "Invalid session" });
    }
    req.user = decoded as { id: string; email: string; iat: number; exp: number };

    next();

    }  catch (error) {
  if (error instanceof jwt.TokenExpiredError) {
    logger.warn({ module: 'shared', middleware: 'requireToken', path: req.originalUrl }, 'access token expired');
    return res.status(401).json({ success: false, msg: "Token expired" });
  }
  if (error instanceof jwt.JsonWebTokenError) {
    logger.warn({ module: 'shared', middleware: 'requireToken', path: req.originalUrl }, 'invalid access token');
    return res.status(401).json({ success: false, msg: "Invalid token" });
  }
  const err = error instanceof Error ? error : new Error(String(error));
  logger.error({ module: 'shared', middleware: 'requireToken', path: req.originalUrl, err: err.message, stack: err.stack }, 'requireToken middleware error');
  return res.status(500).json({ success: false, msg: "Internal server error" });
}
   
 }