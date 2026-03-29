import z from 'zod';

// export const KeysValidators = z.object({
//   linkedinApiKey: z.string().min(1, { message: "LinkedIn API Key is required" }),
//   aiApiKey: z.string().min(1, { message: "AI API Key is required" }),
//   aiProvider: z.enum(["gemini", "openai", "claude"])
// }).superRefine((data, ctx) => {
//   const prefixMap = {
//     gemini: { prefix: "AIza", label: "Gemini" },
//     openai: { prefix: "sk-proj", label: "OpenAI" },
//     claude: { prefix: "sk-ant", label: "Claude" },
//   };

//   const { prefix, label } = prefixMap[data.aiProvider];

//   if (!data.aiApiKey.startsWith(prefix)) {
//     ctx.addIssue({
//       path: ["aiApiKey"],   
//       message: `${label} API Key must start with "${prefix}"`,
//       code: z.ZodIssueCode.custom,
//     });
//   }
// });


const baseKeysSchema = z.object({
  linkedinApiKey: z.string().min(1, { message: "LinkedIn API Key is required" }),
  aiApiKey: z.string().min(1, { message: "AI API Key is required" }),
  aiProvider: z.enum(["gemini", "openai", "claude"]),
});

export const KeysValidators = baseKeysSchema.superRefine((data, ctx) => {
  const prefixMap = {
    gemini: { prefix: "AIza", label: "Gemini" },
    openai: { prefix: "sk-proj", label: "OpenAI" },
    claude: { prefix: "sk-ant", label: "Claude" },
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