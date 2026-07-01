
import crypto from 'node:crypto'
import { draft_tokens } from '../../../db/index.js';
import db from '../../../db/db.js';
import { eq } from 'drizzle-orm';
import type { Response } from 'express';

// generate draft token
export const generateDraftToken = ()=>{
        const token =  crypto.randomBytes(32).toString('hex');
        return token;
}

// hash draft token
export const  hashDraftToken = (token : string)=>{
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        return tokenHash;
}

// validate token from db
export const validateDraftToken =  async (token :  string, res : Response)=>{
    const tokenHash = crypto.createHash('sha256').update(token as string) .digest('hex')
    
      const [tokenData] = await db
        .select()
        .from(draft_tokens)
        .where(eq(draft_tokens.token_hash, tokenHash));
    
      if (!tokenData) {
        return res.status(401).json({
          success: false,
          msg: "Unauthorized",
        });
      }
    
      if (new Date() > tokenData?.expires_at) {
        return res.status(401).json({
          success: false,
          msg: "Token is expired",
        });
      }
    
      if (tokenData.used) {
        return res.status(401).json({ success: false, msg: "Token already used" });
    }

    return tokenData.post_id ;
    
}