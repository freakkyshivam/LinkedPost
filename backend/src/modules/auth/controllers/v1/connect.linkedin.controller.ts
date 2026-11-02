import type { Request, Response } from "express";
import crypto from "node:crypto";
import { env } from "../../../../config/env.js";
import { saveLinkedinToken } from "../../utils/save_linkedin_tokens.js";
import axios from "axios";
import db from "../../../../db/db.js";
import { users, linkedin_oauth_token } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import redis from "../../../../config/redis.js";

export const initiateLinkedInConnect = (req: Request, res: Response) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const state = crypto.randomBytes(32).toString("hex");
  req.session.oauthState = state;

  req.session.pendingUserId = req.user.id;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.LINKEDIN_CLIENT_ID,
    redirect_uri: env.LINKEDIN_CONNECT_REDIRECT_URI, // different from login callback
    state,
    scope: "openid profile email w_member_social",
  });

  req.session.save((err) => {
    if (err) return res.status(500).json({ error: "Session error" });
    res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`);
  });
};

export const linkedinConnectCallback = async (req: Request, res: Response) => {
  const clientUrl = env.CLIENT_URL;
     const settingsUrl = `${clientUrl}/dashboard/settings`

  try {
    const { code, state, error } = req.query as Record<
      string,
      string | undefined
    >;

    if (error) {
      return res.redirect(`${settingsUrl}?error=${error}`)
    }

    if (!code || !state) {
      return res.redirect(`${settingsUrl}?error=missing_params`)
    }

    if (!req.session.oauthState || state !== req.session.oauthState) {
      return res.redirect(`${settingsUrl}?error=state_mismatch`)
    }

    const userId = req.session.pendingUserId;
    if (!userId) {
      return res.redirect(`${settingsUrl}?error=no_pending_user`)
    }
    const tokenResponse = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: env.LINKEDIN_CONNECT_REDIRECT_URI,
        client_id: env.LINKEDIN_CLIENT_ID,
        client_secret: env.LINKEDIN_CLIENT_SECRET,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );

    const { access_token, expires_in } = tokenResponse.data;
    const expiresAt = new Date(Date.now() + expires_in * 1000);

    const userInfoResponse = await axios.get(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${access_token}` },
      },
    );

    const { email: linkedinEmail } = userInfoResponse.data;

    const [currentUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (currentUser?.email !== linkedinEmail) {
      return res.redirect(
        `${settingsUrl}?error=email_mismatch&msg=LinkedIn email does not match your account email`,
      );
    }

    await saveLinkedinToken(userId, access_token, expiresAt);

    // Store linkedin_id in linkedin_oauth_token table
    await db
      .insert(linkedin_oauth_token)
      .values({ user_id: userId, google_id: userInfoResponse.data.sub })
      .onConflictDoUpdate({
        target: linkedin_oauth_token.user_id,
        set: { google_id: userInfoResponse.data.sub, updated_at: new Date() },
      });

    await new Promise<void>((resolve, reject) => {
  delete req.session.pendingUserId
  delete req.session.oauthState
  req.session.save((err) => err ? reject(err) : resolve())
})

    await redis.del(`user:me:${userId}`);
    return res.redirect(`${settingsUrl}?linkedin=connected`)
  } catch (error) {
    console.error("LinkedIn connect error:", error);
    return res.redirect(`${settingsUrl}?error=connect_failed`);
  }
};
