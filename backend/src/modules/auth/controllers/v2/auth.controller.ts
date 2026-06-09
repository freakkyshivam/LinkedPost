import type { Request, Response } from "express";
import argon2 from "argon2";
import db from "../../../../db/db.js";
import { users } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { env } from "../../../../config/env.js";
import { saveSessions } from "../../utils/auth.utils.js";

const clientUrl = env.CLIENT_URL;

export const loginWithPassword = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password || password === '' || password === null) {
    return res.status(400).json({
      success: false,
      msg: "Invalid details",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (!user) {
    return res.status(400).json({
      success: false,
      msg: "Invalid email or password",
    });
  }

  if(user.hashPassword === null){
    return res.status(400).json({
        success : false,
        msg : "Password login not availble for this account, Please use google auth"
    })
  }

  const isValid = await argon2.verify(user.hashPassword!, password);

  if (!isValid) {
    return res.status(400).json({
      success: false,
      msg: "Invalid email or password",
    });
  }

  if (user.twoFactorEnabled) {
    req.session.pendingUserId = user.id;
    await new Promise((resolve) => req.session.save(resolve));
    // return res.redirect(`${clientUrl}/auth/2fa/verify`);
    return res.status(200).json({
        success : false,
        msg : "Two Factor authentication enabled",
        is2Fa : true,
        frontendRedirectUrl : '/auth/2fa/verify',
        backendRedirectUrl : "/api/v2/auth/2fa/login/verify"
    })
  }

  const result = await saveSessions(user, req, res);

  if (result?.hasActiveSession) {
    req.session.pendingUserId = user.id;
    await new Promise((resolve) => req.session.save(resolve));
    // return res.redirect(`${clientUrl}/auth/active-session`);
     return res.status(200).json({
        success : false,
        msg : "Active session exists",
        frontendRedirectUrl : '/auth/active-session',
         isActiveSession : true
    })
  }

  return res.status(200).json({
    success : true,
    msg : "Login successfully",
    data : {
      name : user.name,
      email : user.email,
      twoFactorEnabled : user.twoFactorEnabled,
      hasPassword : user.hashPassword !== null
    }
  })
};
