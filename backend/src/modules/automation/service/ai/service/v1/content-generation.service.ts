 

import { generateWithGemini } from "../../provider/gemini.service.js"
import { generateWithClaude } from "../../provider/claude.service.js"
import { generateWithGroq } from "../../provider/groq.service.js"
import { generateWithOpenAI } from "../../provider/openai.service.js"
import { decrypt } from "../../../../../../shared/utils/encrypt-decrypt-key.js"

import { buildPrompt } from "../../../../constant/content-prompt.js"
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

 