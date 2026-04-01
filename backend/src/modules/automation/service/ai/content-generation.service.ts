import generateContentUsingGemini from './gemini.service.js'
import { prompt } from '../../constant/content-prompt.js'
import { decrypt } from '../../../../shared/utils/encrypt-decrypt-key.js'

export const generateContent = async (
  topicName: string,
  seriesName: string,
  dayNumber: number,
  aiProvider: string,
  encryptedKey: string,
  userId: string
): Promise<string> => {

  const decryptedKey = decrypt(encryptedKey, userId)
  const builtPrompt = prompt(topicName, dayNumber, seriesName, 'intermediate', 'developers')

  if (aiProvider === 'gemini') {
    return await generateContentUsingGemini(builtPrompt, decryptedKey)
  }

  throw new Error(`Unsupported provider: ${aiProvider}`)
}