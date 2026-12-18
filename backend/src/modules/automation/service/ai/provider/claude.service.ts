
 import Anthropic from "@anthropic-ai/sdk";
 import logger from "../../../../../shared/pino/logger.js";

export const generateWithClaude = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const anthropic = new Anthropic({ apiKey })

  try {
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    })

    const block = response.content[0]
    if (!block || block.type !== 'text') {
      logger.warn({ module: 'automation', provider: 'claude' }, 'claude returned empty content')
      throw new Error('Claude returned empty content')
    }
    logger.info({ module: 'automation', provider: 'claude' }, 'claude content generated')
    return block.text
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error({ module: 'automation', provider: 'claude', err: err.message, stack: err.stack }, 'claude generation failed')
    throw error
  }
}

 
 