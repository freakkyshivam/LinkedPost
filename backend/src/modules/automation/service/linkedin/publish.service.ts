 
import axios from 'axios'
import db from '../../../../db/db.js'
import { linkedinTokens, linkedin_oauth_token } from '../../../../db/index.js'
import { eq } from 'drizzle-orm'
import { decrypt } from '../../../../shared/utils/encrypt-decrypt-key.js'

export const publishToLinkedIn = async (
  userId: string,
  content: string
) => {

  //   get stored token  
  const [tokenRow] = await db
    .select()
    .from(linkedinTokens)
    .where(eq(linkedinTokens.user_id, userId))
    .limit(1)

  if (!tokenRow) {
    throw new Error('No LinkedIn token found — user must connect LinkedIn')
  }

  if (tokenRow.expires_at < new Date()) {
    throw new Error('LinkedIn token expired — user must reconnect LinkedIn')
  }

  //   get linkedin_id from linkedin_oauth_token table
  const [oauthRow] = await db
    .select({ linkedin_id: linkedin_oauth_token.google_id })
    .from(linkedin_oauth_token)
    .where(eq(linkedin_oauth_token.user_id, userId))
    .limit(1)

  if (!oauthRow?.linkedin_id) {
    throw new Error('No LinkedIn ID found for user')
  }

  //  decrypt token 
  const accessToken = decrypt(tokenRow.access_token, userId)

  //  publish post 
  const {data} = await axios.post(
    'https://api.linkedin.com/v2/ugcPosts',
    {
      author:         `urn:li:person:${oauthRow.linkedin_id}`,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary:    { text: content },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    },
    {
      headers: {
        Authorization:                  `Bearer ${accessToken}`,
        'Content-Type':                 'application/json',
        'X-Restli-Protocol-Version':    '2.0.0',
      },
    }
  )
  console.log(`✅ Published to LinkedIn for user ${userId} and post id ${data?.id}`)
  return data;
}