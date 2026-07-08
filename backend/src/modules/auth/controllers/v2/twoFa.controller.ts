import type { Request, Response } from "express";
import {
  generateBackupCode,
  generateTwoFactorSecret,
  verifyTwoFactorToken,
} from "../../services/twoFa.service.js";
import db from "../../../../db/db.js";
import { sessions, users } from "../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import crypto from "node:crypto";
import { backupCodesTable } from "../../../../db/schema/backup_codes_schema.js";
import {
  saveSessions,
} from "../../utils/auth.utils.js";
import { env } from "../../../../config/env.js";
 import { emailQueueV2 } from "../../../notifications/queue/v2/queue.js";
import { type EmailJobData } from "../../../notifications/queue/v2/worker.js";
import { generateOtp } from "../../utils/generate_otp.js"; 
import redis from "../../../../config/redis.js";
import argon2 from 'argon2'
const clientUrl = env.CLIENT_URL;

// # Two factor setup
export const twoFactorSetUp = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, req.user.id));

  if (user?.twoFactorEnabled) {
    return res.status(400).json({
      success: false,
      msg: "Two Factor authentication already enabled",
    });
  }
  const { secret, qrCodeUrl } = await generateTwoFactorSecret(req.user.email);

  req.session.twoFactorSecret = secret;
  await new Promise((resolve) => req.session.save(resolve));

  return res.status(200).json({
    success: true,
    qrCodeUrl,
    secret,
  });
};

// # Verify two factor setup
export const verifyTwoFactorSetup = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }
  const { token } = req.body;
  const secret = req.session.twoFactorSecret;

  if (!token || !secret) {
    return res.status(400).json({
      success: false,
      msg: "Missing data",
    });
  }

  const valid = await verifyTwoFactorToken(secret, token);

  if (!valid) {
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
      .update(users)
      .set({
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      })
      .where(eq(users.id, user_id));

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
    return res.status(400).json({
      success: false,
      msg: "Invalid data",
    });
  }
  console.log("Token ", token);
  console.log("Type", type);

  const userId = req.session.pendingUserId;

  console.log("User Id",userId)

  if (!userId) {
    console.log("User id not found")
    throw new Error("Session expired");
  }
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    console.log("User not found")
    return res.status(400).json({
      success: false,
      msg: "Invalid data",
    });
  }

  if (type === "totp") {
    console.log("TOTP verification start");
    const valid = await verifyTwoFactorToken(user.twoFactorSecret!, token);

    if (!valid) {
      console.log("Invalid TOTP");
      return res.status(400).json({
        success: false,
        msg: "Wrong TOTP",
      });
    }
    console.log("TOTP verification complete");
  } else if (type === "backup") {
     console.log("Backupcode verification start");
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
      console.log("Wrong backupcode or used");
      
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
      console.log("Backupcode verification complete");
      
  } else {
    console.log("Invalid verification type")
    return res.status(400).json({
      success: false,
      msg: "Invalid verification type",
    });
  }

  console.log("Session generation start");
  const result = await saveSessions(user, req, res);

  if (result?.hasActiveSession) {
    console.log("Active session exists")
     req.session.pendingUserId;
    return res.status(200).json({
      success: false,
      hasActiveSession: true,
      msg: "Active session exists",
    });
  }

  delete req.session.pendingUserId;
  console.log("Session generation end");
  console.log("2FA verified");
  return res.status(200).json({
    success: true,
    message: "2FA verified",
  });
};

// Disable two factor login
export const disableTwoFactor = async (req : Request, res : Response)=>{
  const user_id = req.user?.id
  if(!user_id){
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    })
  }

  const {verifyType, token} = req.body;

  if(!token || !verifyType){
    return res.status(400).json({
      success : false,
      msg : "Invalid details"
    })
  }

  const [user] = await db.select().from(users).where(eq(users.id, user_id));

  if(!user){
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    })
  }

  if(verifyType === 'otp'){
    const secret = await redis.get(`2fa:pending:${user_id}`);

    if (!secret) {
      return res.status(400).json({
        sucess: false,
        msg: "OTP expired, Please try again later",
      });
    }

    if (token !== secret) {
      return res.status(400).json({
        success: false,
        msg: "Wrong OTP",
      });
    }
  }else if(verifyType === 'password'){
      const isValid = await argon2.verify(user.hashPassword!, token)

      if(!isValid){
        return res.status(400).json({
          success : false,
          msg : "Wrong password....!"
        })
      }
    
  }else{
    return res.status(400).json({
      success : false,
      msg : "Invalid type"
    })
  }
 

  await db.transaction(async tx=>{
    // update users fields twoFactorEnabled false and secret null
   await tx.update(users).set({
      twoFactorEnabled : false,
      twoFactorSecret : null
    }).where(eq(users.id, user_id));

    // delete all backupcodes
    await tx.delete(backupCodesTable).where(eq(backupCodesTable.user_id, user_id))
  })

   // Invalidate user cache
  const cacheKey = `user:me:${user_id}`;
  await redis.del(cacheKey);

  return res.status(200).json({
    success : true,
    msg : "Two Factor authentication disable successfully"
  })
}


// request otp two fa disabled

export const requestTwoFactorDisabledOtp = async(req : Request, res : Response)=>{
  const userId = req.user?.id;
  if(!userId){
    console.log("Not user id");
    
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    })
  }

  const [user] = await db.select().from(users).where(eq(users.id ,userId));

  if(!user){
    console.log("Not user");
    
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

    return res.status(200).json({
      success : true,
      msg : "2FA disabled otp sended succssfully",
    })

}