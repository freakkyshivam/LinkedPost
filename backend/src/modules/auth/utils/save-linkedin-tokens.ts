 
import db from '../../../db/db.js'
import { linkedinTokens } from '../../../db/index.js'
import { encrypt } from '../../../shared/utils/encrypt-decrypt-key.js'
import logger from '../../../shared/logger/logger.js'

export const saveLinkedinToken = async (
  userId: string,
  accessToken: string,
  expiresAt: Date
) => {
  const encryptedToken = encrypt(accessToken, userId)  

  await db.insert(linkedinTokens)
    .values({
      user_id:      userId,
      access_token: encryptedToken,
      expires_at:   expiresAt,
    })
    .onConflictDoUpdate({
      target: linkedinTokens.user_id,
      set: {
        access_token: encryptedToken,
        expires_at:   expiresAt,
      }
    })

  logger.info({ module: "auth", util: "save_linkedin_tokens", userId, expiresAt }, "linkedin token saved");
}