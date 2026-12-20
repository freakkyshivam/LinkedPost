
import { generateWithGemini } from "../../../../integrations/ai/gemini.service.js"
import { generateWithClaude } from "../../../../integrations/ai/claude.service.js"
import { generateWithGroq } from "../../../../integrations/ai/groq.service.js"
import { generateWithOpenAI } from "../../../../integrations/ai/openai.service.js"
import { decrypt } from "../../../../shared/utils/encrypt-decrypt-key.js"
import logger from "../../../../shared/logger/logger.js"

export const contentGenerationService= async (
  prompt : string,
  aiProvider: string,
  encryptedKey: string,
  userId: string,
): Promise<string> => {

  const apiKey = decrypt(encryptedKey, userId)

   logger.info({ module: "automation", service: "content-generation-v2", userId, aiProvider }, "generating content")

   switch (aiProvider) {
    case 'gemini':  return await generateWithGemini(prompt, apiKey)
    case 'openai': return await generateWithOpenAI(prompt, apiKey)
    case 'claude':  return await generateWithClaude(prompt, apiKey)
    case 'groq':    return await generateWithGroq(prompt, apiKey)
    default :
      logger.error({ module: "automation", service: "content-generation-v2", userId, aiProvider }, "unsupported AI provider")
      throw new Error(`Unsupported AI provider: ${aiProvider}`)
  }
}