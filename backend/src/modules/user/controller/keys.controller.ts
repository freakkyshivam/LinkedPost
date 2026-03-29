import type { Request, Response } from "express";
import { KeysValidators,updateKeysValidator } from "../../../shared/validators/keys.validator.js";
import { keys } from "../../../db/index.js";
import db from "../../../db/db.js";
import { and, eq } from "drizzle-orm";
import { encrypt, maskKey } from "../../../shared/utils/encrypt-decrypt-key.js";

export const addKeys = async (req: Request, res: Response) => {
  try {
    console.log("reach");

    if (!req?.user?.id) {
      return res.status(401).json({
        success: false,
        msg: "Unauthorized",
      });
    }

    const [existing] = await db
      .select()
      .from(keys)
      .where(eq(keys.user_id, req.user.id));

    if (existing) {
      return res.status(209).json({
        success: false,
        msg: "API keys already created",
      });
    }

    const validationResult = await KeysValidators.safeParseAsync(req.body);

    if (!validationResult.success) {
      console.log(validationResult.error);

      return res.status(400).json({
        success: true,
        msg: validationResult.error.flatten,
      });
    }

    const { linkedinApiKey, aiApiKey, aiProvider } = validationResult.data;
    const MS_PER_DAY = 24 * 60 * 60 * 1000;

    const encryptedLinkedinKey = encrypt(linkedinApiKey, req.user.id);
    const linkedinMaskedKey = maskKey(linkedinApiKey);

    const encryptedAiKey = encrypt(aiApiKey, req.user.id);
    const aiMaskedKey = maskKey(aiApiKey);

    await db.insert(keys).values({
      linkedin_api_key: encryptedLinkedinKey,
      linkedin_api_key_masked: linkedinMaskedKey,
      ai_api_key: encryptedAiKey,
      ai_api_key_masked: aiMaskedKey,
      ai_key_type: aiProvider,
      user_id: req.user.id,
      expiry_till: new Date(Date.now() + 60 * MS_PER_DAY),
      updated_at: new Date(),
    });
    return res.status(201).json({
      success: false,
      msg: "Keys are securely saved",
    });
  } catch (error) {
    console.error("Keys add error ", error);
    return res.status(500).json({
      success: false,
      msg: "Internal server error : Add keys",
    });
  }
};

export const getApiKey = async (req: Request, res: Response) => {
  if (!req?.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [result] = await db
    .select({
      ai_api_key_masked: keys.ai_api_key_masked,
      linkedin_api_key_masked: keys.linkedin_api_key_masked,
      ai_key_type: keys.ai_key_type,
    })
    .from(keys)
    .where(eq(keys.user_id, req.user.id))
    .limit(1);

  if (!result) {
    return res.status(203).json({
      success: false,
      msg: "No keys found",
    });
  }

  return res.status(200).json({
    success: true,
    result: {
      aiApiKey: result?.ai_api_key_masked,
      linkedinApiKey: result?.linkedin_api_key_masked,
      aiProvider: result?.ai_key_type,
      hasKeys: true,
    },
  });
};

export const updateKey = async (req: Request, res: Response) => {
  if (!req?.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }
 
  const validationResult = await updateKeysValidator.safeParseAsync(
    req.body,
  );

  if (!validationResult.success) {
    return res.status(400).json({
      success: false,
      msg: validationResult.error?.message,
    });
  }

  const { linkedinApiKey, aiApiKey, aiProvider } = validationResult.data;

  const MS_PER_DAY = 24 * 60 * 60 * 1000;
 
  let encryptedLinkedinKey: string | undefined;
  let linkedinMaskedKey: string | undefined;
  let expiryTill: Date | undefined;

  if (linkedinApiKey) {
    encryptedLinkedinKey = encrypt(linkedinApiKey, req.user.id);
    linkedinMaskedKey = maskKey(linkedinApiKey);
    expiryTill = new Date(Date.now() + 60 * MS_PER_DAY);
  }

  let encryptedAiKey: string | undefined;
  let aiMaskedKey: string | undefined;

  if (aiApiKey) {
    encryptedAiKey = encrypt(aiApiKey, req.user.id);
    aiMaskedKey = maskKey(aiApiKey);
  }

  await db.update(keys).set({
    ...(encryptedLinkedinKey && { linkedin_api_key: encryptedLinkedinKey }),
    ...(linkedinMaskedKey && { linkedin_api_key_masked: linkedinMaskedKey }),
    ...(expiryTill && { expiry_till: expiryTill }),
    ...(encryptedAiKey && { ai_api_key: encryptedAiKey }),
    ...(aiMaskedKey && { ai_api_key_masked: aiMaskedKey }),
    ...(aiProvider && { ai_key_type: aiProvider }),
  }).where( 
    eq(keys.user_id, req.user.id),
    
   
);

return res.status(200).json({
  success : true,
  msg : "Keys are updated"
})
};
