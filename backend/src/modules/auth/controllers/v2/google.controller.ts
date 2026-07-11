import type { Request, Response } from "express";

import crypto from "node:crypto";
import url from "node:url";

import { env } from "../../../../config/env.js";

import {
  oauthClient,
  scopes,
  getGoogleUser,
} from "../../strategies/google.strategy.js";
import { saveUser } from "../../utils/save_user_in_db.js";
import { saveSessions } from "../../utils/auth.utils.js";
import { emailQueue } from "../../../notifications/queue/v1/queue.js";
import db from "../../../../db/db.js";
import { two_fa_schema } from "../../../../db/index.js";
import { eq } from "drizzle-orm";

// initiate google
export const initiateGoogle = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");

  const authorizationUrl = oauthClient.generateAuthUrl({
    access_type: "offline",
    state: state,
    scope: scopes,
    include_granted_scopes: true,
  });
  req.session.oauthState = state;
  req.session.save((err) => {
    if (err) return res.status(500).json({ error: "Session error" });
    res.redirect(authorizationUrl);
  });
};

// Google callback
export const googleCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL ?? "http://localhost:5173";

  try {
    const q = url.parse(req.url, true).query;

    if (q.error) {
      console.log("Error", q.error);
      return res.redirect(`${clientUrl}/login?error=${q.error}`);
    } else if (q.state !== req.session.oauthState) {
      console.log("State mismatch. Possible CSRF attack");
      return res.redirect(`${clientUrl}/login?error=state_mismatch`);
      //  return res.status(403).end("State mismatch. Possible CSRF attack");
    } else {
      const code = Array.isArray(q.code) ? q.code[0] : q.code;

      if (!code) {
        return res.redirect(`${clientUrl}/login?error=missing_code`);
      }

      const data = await getGoogleUser(code);

      if (!data) {
        return res.status(400).json({
          success: false,
          msg: "Google not provided any data",
        });
      }

      if (!data?.email) {
        return res.status(400).json({
          success: false,
          msg: "Google not provided email in response",
        });
      }

      const name = data.name || data.given_name || data.email;

      const { user, isNewUser } = await saveUser(
        name,
        data.email,
        data.picture ?? "",
        data.id ?? undefined,
      );
      if (!user) {
        return res.status(401).json({
          success: false,
          msg: "Unauthorized",
        });
      }

      // Check 2FA from two_fa_schema table
      const [twoFaRow] = await db.select().from(two_fa_schema).where(eq(two_fa_schema.user_id, user.id));

      if (twoFaRow?.twoFactorEnabled) {
        req.session.pendingUserId = user.id;
        await new Promise((resolve) => req.session.save(resolve));
        return res.redirect(`${clientUrl}/auth/2fa/verify`);
      }

      const result = await saveSessions(user, req, res);

      if (result?.hasActiveSession) {
        req.session.pendingUserId = user.id;
        await new Promise((resolve) => req.session.save(resolve));
        return res.redirect(`${clientUrl}/auth/active-session`);
      }
      if (isNewUser) {
        await emailQueue.add("welcome", {
          type: "welcome",
          to: user.email,
          name: user.name,
        });
      }
      return res.redirect(`${clientUrl}/dashboard`);
    }
  } catch (error) {
    console.error("Google OAuth error:", error);
    return res.redirect(`${clientUrl}/login?error=auth_failed`);
  }
};
