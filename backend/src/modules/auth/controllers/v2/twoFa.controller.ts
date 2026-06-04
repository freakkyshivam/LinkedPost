import type { Request, Response } from "express";
import {
  generateBackupCode,
  generateTwoFactorSecret,
  verifyTwoFactorToken,
} from "../../services/twoFa.service.js";
import db from "../../../../db/db.js";
import { users } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import crypto from "node:crypto";
import { backupCodesTable } from "../../../../db/schema/backup_codes_schema.js";

export const twoFactorSetUp = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.id, req.user.id));

  if(user?.twoFactorEnabled){
    return res.status(400).json({
        success : false,
        msg : "Two Factor authentication already enabled"
    })
  }
  const { secret, qrCodeUrl } = await generateTwoFactorSecret(req.user.email);

  req.session.twoFactorSecret = secret;

  return res.status(200).json({
    success: true,
    qrCodeUrl,
    secret,
  });
};


export const verifyTwoFactor = async (req: Request, res: Response) => {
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

  const userId = req.user.id;
 
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      })
      .where(eq(users.id, userId));

     
    const backupCodeRows = backup_codes.map((code) => ({
      user_id: userId,
      codes: crypto.createHash("sha256").update(code).digest("hex"),
    }));

    await tx.insert(backupCodesTable).values(backupCodeRows);
  });

  return res.status(200).json({
    success: true,
    msg: "Two Factor Enabled Successfully",
    backup_codes,
  });
};
