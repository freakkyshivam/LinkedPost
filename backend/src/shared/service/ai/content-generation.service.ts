 
import { buildPrompt } from '../../../modules/automation/constant/v1/content-prompt.js'
import { decrypt } from '../../utils/encrypt-decrypt-key.js'
import { generateWithGemini } from './gemini.service.js'
import { generateWithOpenAI } from './openai.service.js'
import { generateWithGroq } from './groq.service.js'
import { generateWithClaude } from './claude.service.js'

export const generateContent = async (
  topicName: string,
  dayNumber: number,
  aiProvider: string,
  encryptedKey: string,
  userId: string,
): Promise<string> => {

  const apiKey = decrypt(encryptedKey, userId)

  const prompt =   buildPrompt(topicName, dayNumber)

  switch (aiProvider) {
    case 'gemini':  return await generateWithGemini(prompt, apiKey)
    case 'openai': return await generateWithOpenAI(prompt, apiKey)
    case 'claude':  return await generateWithClaude(prompt, apiKey)
    case 'groq':    return await generateWithGroq(prompt, apiKey)
    default: throw new Error(`Unsupported AI provider: ${aiProvider}`)
  }
}

export const generateContentV2 = async (
  prompt : string,
  aiProvider: string,
  encryptedKey: string,
  userId: string,
): Promise<string> => {

  const apiKey = decrypt(encryptedKey, userId)

   switch (aiProvider) {
    case 'gemini':  return await generateWithGemini(prompt, apiKey)
    case 'openai': return await generateWithOpenAI(prompt, apiKey)
    case 'claude':  return await generateWithClaude(prompt, apiKey)
    case 'groq':    return await generateWithGroq(prompt, apiKey)
    default: throw new Error(`Unsupported AI provider: ${aiProvider}`)
  }
}
 