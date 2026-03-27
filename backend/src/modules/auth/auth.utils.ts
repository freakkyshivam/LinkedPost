import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import type { StringValue } from 'ms';
 import { users } from '../../db/index.js';
import db from '../../db/db.js';
import { sessions } from '../../db/schema/session_schema.js';
 import type { Request, Response } from 'express';
 import type { InferSelectModel } from 'drizzle-orm';

 export type IUser = InferSelectModel<typeof users>;

export const generateAccessToken = (id: string, email: string) => {
  return jwt.sign(
    { id, email },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_SECRET_EXPIRY as StringValue }
  );
};

export const generateRefreshToken = (id : string)=>{
    return jwt.sign({
        id
    }, env.JWT_REFRESH_SECRET,{
        expiresIn : env.JWT_REFRESH_SECRET_EXPIRY as StringValue
    })
}

 export const saveSessions = async (user : IUser, req:Request, res : Response)=>{
    const access_token = generateAccessToken(user.id, user.email);
    const refresh_token = generateRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const [session] = await db.insert(sessions).values({
        user_id : user.id,
        refresh_token : refresh_token,
        expires_at : expiresAt,
        user_agent : req.headers['user-agent'],
        ip : req.ip
    }).returning();

    if(!session){
  throw new Error('Failed to create session')  
}

    res.cookie("access_token", access_token,{
        httpOnly : false,
        secure : env.NODE_ENV === 'production',
        sameSite :  'lax' ,
        maxAge : 15 * 60 * 1000
    })
    res.cookie("sid", session.id,{
        httpOnly : true,
        secure : env.NODE_ENV === 'production',
        sameSite : 'lax' ,
        maxAge : 30 * 24* 60 * 60 *  1000
    })
 }