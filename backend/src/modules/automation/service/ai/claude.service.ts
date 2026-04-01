 
 import Anthropic from "@anthropic-ai/sdk";

export default async function generateContentUsingClaude(prompt : string, key : string) {
  
  const anthropic = new Anthropic({
    apiKey : key
  });
  const msg = await anthropic.messages.create({
    model: "claude-sonet-4-6",
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content:
           prompt
      }
    ]
  });
   return msg;
}

 
 