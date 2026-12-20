import type { Request, Response } from "express";
import {
  generateBackupCode,
  generateTwoFactorSecret,
  verifyTwoFactorToken,
} from "../../services/two-fa.service.js";
import db from "../../../../db/db.js";
import { sessions, users, backupCodesTable, two_fa_schema, user_password } from "../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import crypto from "node:crypto";
import {
  saveSessions,
} from "../../utils/auth.utils.js";
import { env } from "../../../../config/env.js";
 import { emailQueueV2 } from "../../../../jobs/queues/v2/email.queue.js";
import { type EmailJobData } from "../../../../jobs/workers/v2/email.worker.js";
import { generateOtp } from "../../utils/generate-otp.js"; 
import redis from "../../../../config/redis.js";
import argon2 from 'argon2'
import logger from "../../../../shared/logger/logger.js";
const clientUrl = env.CLIENT_URL;

// # Two factor setup
export const twoFactorSetUp = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "twoFactorSetUp" }, "unauthorized twoFactorSetUp attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, req.user.id));
  const [twoFaRow] = await db.select().from(two_fa_schema).where(eq(two_fa_schema.user_id, req.user.id));

  if (twoFaRow?.twoFactorEnabled) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "twoFactorSetUp", userId: req.user.id }, "2fa already enabled");
    return res.status(400).json({
      success: false,
      msg: "Two Factor authentication already enabled",
    });
  }
  const { secret, qrCodeUrl } = await generateTwoFactorSecret(req.user.email);

  req.session.twoFactorSecret = secret;
  await new Promise((resolve) => req.session.save(resolve));

  logger.info({ module: "auth", controller: "two_fa", subController: "twoFactorSetUp", userId: req.user.id }, "2fa setup secret generated");

  return res.status(200).json({
    success: true,
    qrCodeUrl,
    secret,
  });
};

// # Verify two factor setup
export const verifyTwoFactorSetup = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorSetup" }, "unauthorized verifyTwoFactorSetup attempt");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }
  const { token } = req.body;
  const secret = req.session.twoFactorSecret;

  if (!token || !secret) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorSetup", userId: req.user.id }, "missing token or session secret");
    return res.status(400).json({
      success: false,
      msg: "Missing data",
    });
  }

  const valid = await verifyTwoFactorToken(secret, token);

  if (!valid) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorSetup", userId: req.user.id }, "invalid 2fa setup token");
    return res.status(400).json({
      success: false,
      msg: "Wrong Data",
    });
  }
  const backup_codes = Array.from(
    {
      length: 10,
    },
    generateBackupCode,
  );

  const user_id= req.user.id;

  await db.transaction(async (tx) => {
    await tx
      .insert(two_fa_schema)
      .values({
        user_id: user_id,
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      })
      .onConflictDoUpdate({
        target: two_fa_schema.user_id,
        set: { twoFactorEnabled: true, twoFactorSecret: secret, updated_at: new Date() },
      });

    const backupCodeRows = backup_codes.map((code) => ({
      user_id: user_id,
      codes: crypto.createHash("sha256").update(code).digest("hex"),
    }));

    await tx.insert(backupCodesTable).values(backupCodeRows);
  });

   // Invalidate user cache
  const cacheKey = `user:me:${user_id}`;
  await redis.del(cacheKey);

    const [user] = await db.select({
      email : users.email,
      name : users.email,
      ip : sessions.ip,
      userAgent : sessions.user_agent
    }).from(users).where(eq(users.id, user_id)).leftJoin(sessions, eq(sessions.user_id,user_id))

   if(user){ emailQueueV2.add('2fa_enabled_alert',{
      type : "2fa_enabled_alert",
      to : user?.email,
      name : user?.name,
      meta : {
        ip : user?.ip!,
        device : user?.userAgent!,
        time :new Date().toLocaleString(),
      }
    }satisfies EmailJobData)
  }

  logger.info({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorSetup", userId: user_id }, "2fa enabled successfully");

  return res.status(200).json({
    success: true,
    msg: "Two Factor Enabled Successfully",
    backup_codes,
  });
};

// Verify Two factor login
export const verifyTwoFactorLogin = async (req: Request, res: Response) => {
  const { token, type } = req.body;

  if (!token || !type) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin" }, "missing token or verification type");
    return res.status(400).json({
      success: false,
      msg: "Invalid data",
    });
  }

  const userId = req.session.pendingUserId;

  if (!userId) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", type }, "pendingUserId missing in session");
    throw new Error("Session expired");
  }
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId }, "user not found");
    return res.status(400).json({
      success: false,
      msg: "Invalid data",
    });
  }

  if (type === "totp") {
    logger.debug({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "starting totp verification");
    const [twoFaRow] = await db.select().from(two_fa_schema).where(eq(two_fa_schema.user_id, userId));
    const valid = await verifyTwoFactorToken(twoFaRow?.twoFactorSecret!, token);

    if (!valid) {
      logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "invalid totp token");
      return res.status(400).json({
        success: false,
        msg: "Wrong TOTP",
      });
    }
    logger.info({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "totp verification complete");
  } else if (type === "backup") {
    logger.debug({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "starting backup code verification");
    const hash = crypto.createHash("sha256").update(token).digest("hex");

    const [data] = await db
      .select()
      .from(backupCodesTable)
      .where(
        and(
          eq(backupCodesTable.user_id, userId),
          eq(backupCodesTable.codes, hash),
          eq(backupCodesTable.used, false),
        ),
      );

    if (!data) {
      logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "invalid or already used backup code");
      return res.status(400).json({
        success: false,
        msg: "Backup code are used or wrong",
      });
    }

    await db.delete(backupCodesTable)
    .where(
        and(
            eq(backupCodesTable.user_id, userId),
            eq(backupCodesTable.codes, hash)
        )
    );
    logger.info({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "backup code verification complete");
  } else {
    logger.warn({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "invalid 2fa verification type");
    return res.status(400).json({
      success: false,
      msg: "Invalid verification type",
    });
  }

  const result = await saveSessions(user, req, res);

  if (result?.hasActiveSession) {
    logger.info({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId }, "active session exists during 2fa login");
     req.session.pendingUserId;
    return res.status(200).json({
      success: false,
      hasActiveSession: true,
      msg: "Active session exists",
    });
  }

  delete req.session.pendingUserId;
  logger.info({ module: "auth", controller: "two_fa", subController: "verifyTwoFactorLogin", userId, type }, "2fa login verified");
  return res.status(200).json({
    success: true,
    message: "2FA verified",
  });
};

// Disable two factor login
export const disableTwoFactor = async (req : Request, res : Response)=>{
  const user_id = req.user?.id
  if(!user_id){
    logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor" }, "unauthorized disableTwoFactor attempt");
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    })
  }

  const {verifyType, token} = req.body;

  if(!token || !verifyType){
    logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id }, "missing token or verifyType");
    return res.status(400).json({
      success : false,
      msg : "Invalid details"
    })
  }

  const [user] = await db.select().from(users).where(eq(users.id, user_id));

  if(!user){
    logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id }, "user not found");
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    })
  }

  if(verifyType === 'otp'){
    const secret = await redis.get(`2fa:pending:${user_id}`);

    if (!secret) {
      logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id }, "2fa disable otp expired");
      return res.status(400).json({
        sucess: false,
        msg: "OTP expired, Please try again later",
      });
    }

    if (token !== secret) {
      logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id }, "wrong 2fa disable otp");
      return res.status(400).json({
        success: false,
        msg: "Wrong OTP",
      });
    }
  }else if(verifyType === 'password'){
      const [pwRow] = await db.select().from(user_password).where(eq(user_password.user_id, user_id));
      const isValid = await argon2.verify(pwRow?.hashPassword!, token)

      if(!isValid){
        logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id }, "wrong password while disabling 2fa");
        return res.status(400).json({
          success : false,
          msg : "Wrong password....!"
        })
      }
    
  }else{
    logger.warn({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id, verifyType }, "invalid verifyType");
    return res.status(400).json({
      success : false,
      msg : "Invalid type"
    })
  }
 

  await db.transaction(async tx=>{
    // Disable 2FA in two_fa_schema table
    await tx.update(two_fa_schema).set({
      twoFactorEnabled : false,
      twoFactorSecret : null
    }).where(eq(two_fa_schema.user_id, user_id));

    // delete all backupcodes
    await tx.delete(backupCodesTable).where(eq(backupCodesTable.user_id, user_id))
  })

   // Invalidate user cache
  const cacheKey = `user:me:${user_id}`;
  await redis.del(cacheKey);

  logger.info({ module: "auth", controller: "two_fa", subController: "disableTwoFactor", userId: user_id, verifyType }, "2fa disabled successfully");

  return res.status(200).json({
    success : true,
    msg : "Two Factor authentication disable successfully"
  })
}


// request otp two fa disabled

export const requestTwoFactorDisabledOtp = async(req : Request, res : Response)=>{
  const userId = req.user?.id;
  if(!userId){
    logger.warn({ module: "auth", controller: "two_fa", subController: "requestTwoFactorDisabledOtp" }, "unauthorized requestTwoFactorDisabledOtp attempt");
    
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    })
  }

  const [user] = await db.select().from(users).where(eq(users.id ,userId));

  if(!user){
    logger.warn({ module: "auth", controller: "two_fa", subController: "requestTwoFactorDisabledOtp", userId }, "user not found");
    
    return res.status(401).json({
      success :false,
      msg : "Unauthorized"
    })
  }

  const otp = generateOtp(8)
    await redis.set(`2fa:pending:${userId}`, otp, 'EX',600)

       await emailQueueV2.add("2fa_disabled_otp",{
      type : "2fa_disabled_otp",
      to : user.email,
      name : user.email,
      otp : otp
    })

    logger.info({ module: "auth", controller: "two_fa", subController: "requestTwoFactorDisabledOtp", userId }, "2fa disabled otp queued");

    return res.status(200).json({
      success : true,
      msg : "2FA disabled otp sended succssfully",
    })

}