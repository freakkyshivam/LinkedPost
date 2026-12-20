
import crypto from 'node:crypto'
import { draft_tokens } from '../../../db/index.js';
import db from '../../../db/db.js';
import { eq } from 'drizzle-orm';
import logger from '../../../shared/logger/logger.js';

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
export const validateDraftToken =  async (token :  string)=>{
    const tokenHash = crypto.createHash('sha256').update(token as string) .digest('hex')
    
      const [tokenData] = await db
        .select()
        .from(draft_tokens)
        .where(eq(draft_tokens.token_hash, tokenHash));
    
     if (!tokenData) {
       logger.warn({ module: "post", service: "token", action: "validateDraftToken" }, "invalid draft token");
       throw new Error('INVALID_TOKEN');
     }
    if (new Date() > tokenData.expires_at) {
      logger.warn({ module: "post", service: "token", action: "validateDraftToken", postId: tokenData.post_id }, "draft token expired");
      throw new Error('TOKEN_EXPIRED');
    }
    if (tokenData.used) {
      logger.warn({ module: "post", service: "token", action: "validateDraftToken", postId: tokenData.post_id }, "draft token already used");
      throw new Error('TOKEN_USED');
    }
    return tokenData.post_id;
    
}