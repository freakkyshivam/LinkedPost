import axios from 'axios'
import db from '../../../../db/db.js'
import { linkedinTokens, users } from '../../../../db/index.js'
import { eq } from 'drizzle-orm'
import { decrypt } from '../../../../shared/utils/encrypt-decrypt-key.js'

 

interface PublishOptions {
  userId:    string
  content:   string
  imageUrl?: string   // optional — public URL of image to post
  imageBuffer?: Buffer // optional — raw image buffer
  imageMimeType?: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
}

interface LinkedInCredentials {
  accessToken: string
  linkedinId:  string
}

//  Get Credentials 

const getCredentials = async (userId: string): Promise<LinkedInCredentials> => {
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

  const [user] = await db
    .select({ linkedin_id: users.linkedin_id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)

  if (!user?.linkedin_id) {
    throw new Error('No LinkedIn ID found for user')
  }

  const accessToken = decrypt(tokenRow.access_token, userId)

  return { accessToken, linkedinId: user.linkedin_id }
}

//   Step 1: Register Image Upload  

const registerImageUpload = async (
  accessToken: string,
  linkedinId: string
): Promise<{ uploadUrl: string; assetId: string }> => {
  const res = await axios.post(
    'https://api.linkedin.com/v2/assets?action=registerUpload',
    {
      registerUploadRequest: {
        recipes:              ['urn:li:digitalmediaRecipe:feedshare-image'],
        owner:                `urn:li:person:${linkedinId}`,
        serviceRelationships: [{
          relationshipType: 'OWNER',
          identifier:       'urn:li:userGeneratedContent',
        }],
      },
    },
    {
      headers: {
        Authorization:               `Bearer ${accessToken}`,
        'Content-Type':              'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
    }
  )

  const uploadUrl = res.data.value.uploadMechanism[
    'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'
  ].uploadUrl

  const assetId = res.data.value.asset

  return { uploadUrl, assetId }
}

//  Step 2: Upload Image  

const uploadImage = async (
  uploadUrl: string,
  accessToken: string,
  imageData: Buffer,
  mimeType: string
): Promise<void> => {
  await axios.put(uploadUrl, imageData, {
    headers: {
      Authorization:  `Bearer ${accessToken}`,
      'Content-Type': mimeType,
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  })
}

//  Step 3: Fetch Image from URL  

const fetchImageFromUrl = async (imageUrl: string): Promise<Buffer> => {
  const res = await axios.get(imageUrl, { responseType: 'arraybuffer' })
  return Buffer.from(res.data)
}

//  Publish Text Only

const publishTextPost = async (
  accessToken: string,
  linkedinId: string,
  content: string
): Promise<void> => {
  await axios.post(
    'https://api.linkedin.com/v2/ugcPosts',
    {
      author:          `urn:li:person:${linkedinId}`,
      lifecycleState:  'PUBLISHED',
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
        Authorization:               `Bearer ${accessToken}`,
        'Content-Type':              'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
    }
  )
}

// Publish Image + Text 

const publishImagePost = async (
  accessToken: string,
  linkedinId: string,
  content: string,
  assetId: string
): Promise<void> => {
  await axios.post(
    'https://api.linkedin.com/v2/ugcPosts',
    {
      author:          `urn:li:person:${linkedinId}`,
      lifecycleState:  'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary:    { text: content },
          shareMediaCategory: 'IMAGE',
          media: [{
            status:       'READY',
            description:  { text: content.slice(0, 200) }, // first 200 chars as description
            media:        assetId,
            title:        { text: 'Post Image' },
          }],
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    },
    {
      headers: {
        Authorization:               `Bearer ${accessToken}`,
        'Content-Type':              'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
    }
  )
}

// Main Publish Function 

export const publishToLinkedIn = async (options: PublishOptions): Promise<void> => {
  const { userId, content, imageUrl, imageBuffer, imageMimeType } = options

  // get credentials
  const { accessToken, linkedinId } = await getCredentials(userId)

  //  text only post 
  if (!imageUrl && !imageBuffer) {
    await publishTextPost(accessToken, linkedinId, content)
    console.log(`✅ Text post published for user ${userId}`)
    return
  }

  // image post 
  console.log(`🖼️ Uploading image for user ${userId}...`)

  // get image data — either from buffer or url
  let imgBuffer: Buffer
  let mimeType = imageMimeType ?? 'image/jpeg'

  if (imageBuffer) {
    imgBuffer = imageBuffer
  } else if (imageUrl) {
    imgBuffer = await fetchImageFromUrl(imageUrl)
    // detect mime type from url extension
    if (imageUrl.endsWith('.png'))  mimeType = 'image/png'
    if (imageUrl.endsWith('.gif'))  mimeType = 'image/gif'
    if (imageUrl.endsWith('.webp')) mimeType = 'image/webp'
  } else {
    throw new Error('No image data provided')
  }

  // step 1 — register upload
  const { uploadUrl, assetId } = await registerImageUpload(accessToken, linkedinId)

  // step 2 — upload image
  await uploadImage(uploadUrl, accessToken, imgBuffer, mimeType)
  console.log(`✅ Image uploaded, asset: ${assetId}`)

  // step 3 — publish post with image
  await publishImagePost(accessToken, linkedinId, content, assetId)
  console.log(`✅ Image post published for user ${userId}`)
}