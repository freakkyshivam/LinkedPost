import type { Request, Response } from "express";
import { KeysValidators } from "../../../../shared/validators/v1/keys.validator.js";
import { keys } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { and, eq } from "drizzle-orm";
import { decrypt, encrypt, maskKey } from "../../../../shared/utils/encrypt-decrypt-key.js";
import logger from "../../../../shared/logger/logger.js";

import { defaults, listModels, ModelError, validateModel } from "../../../../integrations/ai/models.js";
import redis from "../../../../config/redis.js";

async function configure(req: Request, res: Response, discover: boolean) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, msg: "Unauthorized" });
  const input = KeysValidators.safeParse(req.body);
  if (!input.success) return res.status(400).json({ success: false, msg: "Check provider, API key and model ID." });
  const { aiProvider, aiApiKey, modelName } = input.data;
  const [current] = await db.select().from(keys).where(eq(keys.user_id, userId));
  const same = current?.ai_key_provider === aiProvider ? current : undefined;
  if (!aiApiKey && !same) {
    return res.status(400).json({ success: false, msg: "Enter a key for this provider." });
  }
  const model = modelName || same?.model_name || defaults[aiProvider];
  const selected = aiProvider === "gemini" ? model.replace(/^models\//, "") : model;
  try {
    const key = aiApiKey ?? decrypt(same!.ai_api_key, userId);
    if (discover) {
      const models = await listModels(aiProvider, key);
      return res.json({ success: true, data: { aiProvider, models } });
    }
    await validateModel(aiProvider, key, selected);
  } catch (error) {
    if (error instanceof ModelError) return res.status(error.status).json({ success: false, msg: error.message });
    return res.status(422).json({ success: false, msg: "Could not validate credentials. Re-enter your key." });
  }

  const changes = {
    ai_key_provider: aiProvider,
    model_name: selected,
    ...(aiApiKey ? { ai_api_key: encrypt(aiApiKey, userId), ai_api_key_masked: maskKey(aiApiKey) } : {}),
  };
  // Do not restore an old credential if a different tab rotated it during validation.
  const saved = current
    ? await db.update(keys).set(changes).where(and(eq(keys.user_id, userId),
        eq(keys.ai_api_key, current.ai_api_key))).returning({ id: keys.id })
    : await db.insert(keys).values({ ...changes, user_id: userId, ai_api_key: changes.ai_api_key! })
        .onConflictDoNothing().returning({ id: keys.id });
  if (!saved.length) return res.status(409).json({ success: false, msg: "Configuration changed. Reload and retry." });
  await redis.del(`user:me:${userId}`).catch(() => logger.warn({ userId }, "Profile cache invalidation failed"));
  return res.status(200).json({ success: true, msg: "Keys saved securely", modelName: selected });
}

export const saveKeys = (req: Request, res: Response) => configure(req, res, false);
export const discoverModels = (req: Request, res: Response) => configure(req, res, true);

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
      model_name: keys.model_name,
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
      modelName: result.model_name || defaults[result.ai_key_type],
      hasKeys: true,
    },
  });
};
