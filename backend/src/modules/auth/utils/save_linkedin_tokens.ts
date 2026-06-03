 
import db from '../../../db/db.js'
import { linkedinTokens } from '../../../db/index.js'
import { encrypt } from '../../../shared/utils/encrypt-decrypt-key.js'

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
}