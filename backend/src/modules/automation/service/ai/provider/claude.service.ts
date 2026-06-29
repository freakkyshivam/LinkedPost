
 import Anthropic from "@anthropic-ai/sdk";

export const generateWithClaude = async (
  prompt: string,
  apiKey: string
): Promise<string> => {
  const anthropic = new Anthropic({ apiKey })
 
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001', 
    max_tokens: 300,                       
    messages: [{ role: 'user', content: prompt }],
  })
 
  const block = response.content[0]
  if (!block || block.type !== 'text') throw new Error('Claude returned empty content')
  return block.text
}

 
 