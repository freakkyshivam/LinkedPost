import type { Request, Response } from "express";
import {
  generateBackupCode,
  generateTwoFactorSecret,
  verifyTwoFactorToken,
} from "../../services/twoFa.service.js";
import db from "../../../../db/db.js";
import { users } from "../../../../db/index.js";
import { and, eq } from "drizzle-orm";
import crypto from "node:crypto";
import { backupCodesTable } from "../../../../db/schema/backup_codes_schema.js";
import {
  generateAccessToken,
  saveCookies,
  saveSessions,
} from "../../utils/auth.utils.js";
import { env } from "../../../../config/env.js";
import { log } from "node:console";

const clientUrl = env.CLIENT_URL;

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
  if (!userId) {
    throw new Error("Session expired");
  }
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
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
      return res.status(400).json({
        success: false,
        msg: "Backup code are used or wrong",
      });
    }

    await db
      .update(backupCodesTable)
      .set({
        used: true,
      })
      .where(
        and(
          eq(backupCodesTable.user_id, userId),
          eq(backupCodesTable.codes, hash),
          eq(backupCodesTable.used, false),
        ),
      );
  } else {
    return res.status(400).json({
      success: false,
      msg: "Invalid verification type",
    });
  }

  console.log("Session generation start");
  const result = await saveSessions(user, req, res);

  if (result?.hasActiveSession) {
    delete req.session.pendingUserId;
    return res.status(200).json({
      success: false,
      hasActiveSession: true,
      msg: "Active session exists",
    });
  }

  delete req.session.pendingUserId;
  console.log("Session generation end");
  return res.status(200).json({
    success: true,
    message: "2FA verified",
  });
};
