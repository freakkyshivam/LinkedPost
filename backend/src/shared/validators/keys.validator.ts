import z from 'zod';
 


const baseKeysSchema = z.object({
  aiApiKey: z.string().min(1, { message: "AI API Key is required" }),
  aiProvider: z.enum(["gemini", "openai", "claude", "groq"]),
});

export const KeysValidators = baseKeysSchema.superRefine((data, ctx) => {
  const prefixMap = {
    gemini: { prefix: "AIza", label: "Gemini" },
    openai: { prefix: "sk-proj", label: "OpenAI" },
    claude: { prefix: "sk-ant", label: "Claude" },
    groq: { prefix: 'gsk_', label: 'Groq' },
  };

  const { prefix, label } = prefixMap[data.aiProvider];

  if (!data.aiApiKey.startsWith(prefix)) {
    ctx.addIssue({
      path: ["aiApiKey"],  
      message: `${label} API Key must start with "${prefix}"`,
      code: z.ZodIssueCode.custom,
    });
  }
});

export const updateKeysValidator = baseKeysSchema
  .partial()
  .superRefine((data, ctx) => {
    
    if (!data.aiApiKey || !data.aiProvider) return;

    const prefixMap = {
      gemini: { prefix: "AIza", label: "Gemini" },
      openai: { prefix: "sk-proj", label: "OpenAI" },
      claude: { prefix: "sk-ant", label: "Claude" },
      groq: { prefix: 'gsk_', label: 'Groq' },
    };

    const { prefix, label } = prefixMap[data.aiProvider];

    if (!data.aiApiKey.startsWith(prefix)) {
      ctx.addIssue({
        path: ["aiApiKey"],
        message: `${label} API Key must start with "${prefix}"`,
        code: z.ZodIssueCode.custom,
      });
    }
  });


 

export type KeyInput = z.infer<typeof KeysValidators>;