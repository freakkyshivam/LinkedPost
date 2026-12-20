import type { Request, Response } from "express";
import { KeysValidators } from "../../../../shared/validators/v1/keys.validator.js";
import { keys } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { eq } from "drizzle-orm";
import { encrypt, maskKey } from "../../../../shared/utils/encrypt-decrypt-key.js";
import logger from "../../../../shared/logger/logger.js";

export const saveKeys = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "keys_v1", subController: "saveKeys" }, "unauthorized saveKeys attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const validationResult = await KeysValidators.safeParseAsync(req.body);

  if (!validationResult.success) {
    logger.warn({ module: "user", controller: "keys_v1", subController: "saveKeys", userId: req.user.id }, "keys validation failed");
    return res.status(400).json({
      success: false,
      msg: validationResult.error.flatten(),
    });
  }

  const { aiApiKey, aiProvider } = validationResult.data;

  const encryptedAiKey = encrypt(aiApiKey, req.user.id);
  const aiMaskedKey = maskKey(aiApiKey);

  await db
    .insert(keys)
    .values({
      user_id: req.user.id,
      ai_api_key: encryptedAiKey,
      ai_api_key_masked: aiMaskedKey,
      ai_key_provider: aiProvider,
      updated_at : new Date()
    })
    .onConflictDoUpdate({
      target: keys.user_id,
      set: {
        ai_api_key: encryptedAiKey,
        ai_api_key_masked: aiMaskedKey,
        ai_key_provider: aiProvider,
      },
    });

  logger.info({ module: "user", controller: "keys_v1", subController: "saveKeys", userId: req.user.id, aiProvider }, "ai api key saved");

  return res.status(200).json({
    success: true,
    msg: "Keys saved securely",
  });
};

export const getApiKey = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "user", controller: "keys_v1", subController: "getApiKey" }, "unauthorized getApiKey attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [result] = await db
    .select({
      ai_api_key_masked: keys.ai_api_key_masked,
      ai_key_type: keys.ai_key_provider,
    })
    .from(keys)
    .where(eq(keys.user_id, req.user.id))
    .limit(1);

  if (!result) {
    logger.info({ module: "user", controller: "keys_v1", subController: "getApiKey", userId: req.user.id }, "no api keys found for user");
    return res.status(404).json({
      success: false,
      msg: "No keys found",
    });
  }

  logger.info({ module: "user", controller: "keys_v1", subController: "getApiKey", userId: req.user.id, aiProvider: result.ai_key_type }, "fetched masked api key");

  return res.status(200).json({
    success: true,
    data: {
      aiApiKey: result.ai_api_key_masked,
      aiProvider: result.ai_key_type,
      hasKeys: true,
    },
  });
};
