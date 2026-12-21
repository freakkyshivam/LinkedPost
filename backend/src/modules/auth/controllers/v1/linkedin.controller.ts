import type { Request, Response } from "express";

import crypto from "node:crypto";
import { env } from "../../../../config/env.js";

import { saveUser } from "../../utils/save-user-in-db.js";
import {
  saveSessions, needsTwoFactor,
} from "../../utils/auth.utils.js";
import { sessions, users, linkedin_oauth_token } from "../../../../db/index.js";
import db from "../../../../db/db.js";
import { and, eq } from "drizzle-orm";
import {
  exchangeLinkedInCode,
  getLinkedInAuthorizationUrl,
  getLinkedInUserInfo,
} from "../../../../integrations/social/linkedin/linkedin.oauth.js";
import { saveLinkedinToken } from "../../utils/save-linkedin-tokens.js";
import { emailQueue } from "../../../../jobs/queues/v1/email.queue.js";
import logger from "../../../../shared/logger/logger.js";

 
// inititate linkedin
export const initiateLinkedIn = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");
  req.session.oauthState = state;

  const authorizationUrl = getLinkedInAuthorizationUrl(state, env.LINKEDIN_REDIRECT_URI);

  req.session.save((err) => {
    if (err) {
      logger.error({ module: "auth", controller: "linkedin_v1", subController: "initiateLinkedIn", err: err.message }, "session save error");
      return res.status(500).json({ error: "Session error" });
    }
    logger.info({ module: "auth", controller: "linkedin_v1", subController: "initiateLinkedIn" }, "initiated linkedin oauth");
    res.redirect(authorizationUrl);
  });
};

// linkedin callback
export const linkedinCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL;

  try {
    const { code, state, error } = req.query as Record<
      string,
      string | undefined
    >;

    if (error) {
      logger.warn({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback", oauthError: error }, "linkedin oauth returned error");
      return res.redirect(`${clientUrl}/login?error=${error}`);
    }

    if (!code || !state) {
      logger.warn({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback" }, "missing code or state");
      return res.status(400).json({
        success: false,
        msg: "Missing code or state",
      });
    }

    if (!req.session.oauthState || state !== req.session.oauthState) {
      logger.warn({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback" }, "state mismatch in linkedin oauth callback");
      return res.status(403).json({
        success: false,
        msg: "State mismatch : Possible CSRF attack",
      });
    }

    delete req.session.oauthState;
    const { access_token, expires_in } = await exchangeLinkedInCode(
      code,
      env.LINKEDIN_REDIRECT_URI,
    );
    const expiresAt = new Date(Date.now() + expires_in * 1000);

    const profile = await getLinkedInUserInfo(access_token);
    const { sub: linkedinId, name, email, picture } = profile;

    if (!email) {
      logger.warn({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback" }, "linkedin userinfo missing email");
      return res
        .status(400)
        .json({ success: false, msg: "LinkedIn did not provide email" });
    }

    const [existingLinkedinUser] = await db
      .select()
      .from(linkedin_oauth_token)
      .where(eq(linkedin_oauth_token.google_id, linkedinId))
      .limit(1);

    if (existingLinkedinUser) {
      const [linkedUser] = await db.select().from(users).where(eq(users.id, existingLinkedinUser.user_id!)).limit(1);
      if (linkedUser && linkedUser.email !== email) {
        logger.warn({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback", userId: linkedUser.id }, "linkedin email mismatch");
        return res.redirect(`${clientUrl}/login?error=email_mismatch`);
      }
    }

    const {user,isNewUser} = await saveUser(
      name,
      email,
      picture ?? "",
      undefined,
      linkedinId,
    );
    if (!user) return;

    await saveLinkedinToken(user.id, access_token, expiresAt);

    if (await needsTwoFactor(req, user.id)) return res.redirect(`${clientUrl}/auth/2fa/verify`);
    const result = await saveSessions(user, req, res);

    if (result?.hasActiveSession) {
      await new Promise((resolve) => req.session.save(resolve));
      logger.info({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback", userId: user.id }, "active session detected, redirecting");
      return res.redirect(`${clientUrl}/auth/active-session`);
    }

    if(isNewUser){
      await emailQueue.add("welcome", {
        type: "welcome",
        to: user.email,
        name: user.name,
      });
    }
    logger.info({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback", userId: user.id, isNewUser }, "linkedin oauth login successful");
    return res.redirect(`${clientUrl}/dashboard`);
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    logger.error({ module: "auth", controller: "linkedin_v1", subController: "linkedinCallback", err: err.message, stack: err.stack }, "linkedin oauth callback error");
    return res.redirect(`${clientUrl}/login?error=auth_failed`);
  }
};