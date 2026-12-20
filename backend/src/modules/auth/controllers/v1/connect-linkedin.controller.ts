import type { Request, Response } from "express";
import crypto from "node:crypto";
import { env } from "../../../../config/env.js";
import { saveLinkedinToken } from "../../utils/save-linkedin-tokens.js";
import {
  exchangeLinkedInCode,
  getLinkedInAuthorizationUrl,
  getLinkedInUserInfo,
} from "../../../../integrations/social/linkedin/linkedin.oauth.js";
import db from "../../../../db/db.js";
import { users, linkedin_oauth_token } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import redis from "../../../../config/redis.js";
import logger from "../../../../shared/logger/logger.js";

export const initiateLinkedInConnect = (req: Request, res: Response) => {
  if (!req.user?.id) {
    logger.warn({ module: "auth", controller: "connect_linkedin", subController: "initiateLinkedInConnect" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const state = crypto.randomBytes(32).toString("hex");
  req.session.oauthState = state;

  req.session.pendingUserId = req.user.id;

  const authorizationUrl = getLinkedInAuthorizationUrl(state, env.LINKEDIN_CONNECT_REDIRECT_URI);

  req.session.save((err) => {
    if (err) {
      logger.error(
        { module: "auth", controller: "connect_linkedin", subController: "initiateLinkedInConnect", userId: req.user?.id, err: err.message },
        "session save error during linkedin connect"
      );
      return res.status(500).json({ error: "Session error" });
    }
    logger.info(
      { module: "auth", controller: "connect_linkedin", subController: "initiateLinkedInConnect", userId: req.user?.id },
      "initiated linkedin connect flow"
    );
    res.redirect(authorizationUrl);
  });
};

export const linkedinConnectCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL;
  const settingsUrl = `${clientUrl}/dashboard/settings`;

  try {
    const { code, state, error } = req.query as Record<
      string,
      string | undefined
    >;

    if (error) {
      logger.warn({ module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback", oauthError: error }, "linkedin connect returned error");
      return res.redirect(`${settingsUrl}?error=${error}`);
    }

    if (!code || !state) {
      logger.warn({ module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback" }, "missing code or state in linkedin connect callback");
      return res.redirect(`${settingsUrl}?error=missing_params`);
    }

    if (!req.session.oauthState || state !== req.session.oauthState) {
      logger.warn({ module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback" }, "oauth state mismatch in linkedin connect callback");
      return res.redirect(`${settingsUrl}?error=state_mismatch`);
    }

    const userId = req.session.pendingUserId;
    if (!userId) {
      logger.warn({ module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback" }, "missing pendingUserId in session");
      return res.redirect(`${settingsUrl}?error=no_pending_user`);
    }
    const { access_token, expires_in } = await exchangeLinkedInCode(
      code,
      env.LINKEDIN_CONNECT_REDIRECT_URI,
    );
    const expiresAt = new Date(Date.now() + expires_in * 1000);

    const profile = await getLinkedInUserInfo(access_token);
    const { email: linkedinEmail } = profile;

    const [currentUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (currentUser?.email !== linkedinEmail) {
      logger.warn(
        { module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback", userId },
        "linkedin email mismatch with user account"
      );
      return res.redirect(
        `${settingsUrl}?error=email_mismatch&msg=LinkedIn email does not match your account email`,
      );
    }

    await saveLinkedinToken(userId, access_token, expiresAt);

    // Store linkedin_id in linkedin_oauth_token table
    await db
      .insert(linkedin_oauth_token)
      .values({ user_id: userId, google_id: profile.sub })
      .onConflictDoUpdate({
        target: linkedin_oauth_token.user_id,
        set: { google_id: profile.sub, updated_at: new Date() },
      });

    await new Promise<void>((resolve, reject) => {
      delete req.session.pendingUserId;
      delete req.session.oauthState;
      req.session.save((err) => (err ? reject(err) : resolve()));
    });

    await redis.del(`user:me:${userId}`);
    logger.info(
      { module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback", userId },
      "linkedin account connected successfully"
    );
    return res.redirect(`${settingsUrl}?linkedin=connected`);
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    logger.error(
      { module: "auth", controller: "connect_linkedin", subController: "linkedinConnectCallback", err: err.message, stack: err.stack },
      "linkedin connect callback failed"
    );
    return res.redirect(`${settingsUrl}?error=connect_failed`);
  }
};
