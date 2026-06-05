import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../../config/env.js';
import type { StringValue } from 'ms';
 import { users } from '../../../db/index.js';
import db from '../../../db/db.js';
import { sessions } from '../../../db/schema/session_schema.js';
 import type { Request, Response } from 'express';
 import { eq, type InferSelectModel } from 'drizzle-orm';
import crypto from 'node:crypto'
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

export const generateSid = ()=>{
    return crypto.randomBytes(32).toString('hex')
}

export const saveSessions = async (user: IUser, req: Request, res: Response) => {
  const [existingSession] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.user_id, user.id));

  // if (existingSession) {
  //   return { hasActiveSession: true, session: existingSession }
  // }

  const access_token = generateAccessToken(user.id, user.email);
  const refresh_token = generateRefreshToken(user.id);
  const sid = generateSid();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const [session] = await db.insert(sessions).values({
    sid,
    user_id: user.id,
    refresh_token,
    expires_at: expiresAt,
    user_agent: req.headers['user-agent'],
    ip: req.ip
  }).returning();

  if (!session) throw new Error('Failed to create session');

  saveCookies(req, res, access_token, session.sid)

  return { hasActiveSession: false, session }  
}

 export const saveCookies = async (req : Request, res : Response, access_token : string, sid : string)=>{
    try {
        res.cookie("access_token", access_token,{
        httpOnly : false,
        secure : env.NODE_ENV === 'production',
        sameSite : env.NODE_ENV === 'production' ? 'none' : 'lax' ,
        maxAge : 15 * 60 * 1000
    })
    res.cookie("sid", sid,{
        httpOnly : true,
        secure : env.NODE_ENV === 'production',
        sameSite : env.NODE_ENV === 'production' ? 'none' : 'lax' ,
        maxAge : 30 * 24* 60 * 60 *  1000
    })
    } catch (error) {
        console.error(error)
    }
 }