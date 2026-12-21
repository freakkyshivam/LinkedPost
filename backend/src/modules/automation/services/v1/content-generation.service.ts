 

import { generateWithGemini } from "../../../../integrations/ai/gemini.service.js"
import { generateWithClaude } from "../../../../integrations/ai/claude.service.js"
import { generateWithGroq } from "../../../../integrations/ai/groq.service.js"
import { generateWithOpenAI } from "../../../../integrations/ai/openai.service.js"
import { decrypt } from "../../../../shared/utils/encrypt-decrypt-key.js"

import { buildPrompt } from "../../constants/v1/learning-challenge-prompt.js"
import logger from "../../../../shared/logger/logger.js"
export const generateContent = async (
  topicName: string,
  dayNumber: number,
  aiProvider: string,
  encryptedKey: string,
  userId: string,
  modelName?: string | null,
): Promise<string> => {

  const apiKey = decrypt(encryptedKey, userId)

  const prompt =   buildPrompt(topicName, dayNumber)

   logger.info({ module: "automation", service: "content-generation", userId, aiProvider }, "generating content")

  switch (aiProvider) {
    case 'gemini':  return await generateWithGemini(prompt, apiKey, modelName || undefined)
    case 'openai': return await generateWithOpenAI(prompt, apiKey, modelName || undefined)
    case 'claude':  return await generateWithClaude(prompt, apiKey, modelName || undefined)
    case 'groq':    return await generateWithGroq(prompt, apiKey, modelName || undefined)
     default:
      logger.error({ module: "automation", service: "content-generation", userId, aiProvider }, "unsupported AI provider")
      throw new Error(`Unsupported AI provider: ${aiProvider}`) 
  }
}

 