import type { Request, Response } from "express";
import argon2 from "argon2";
import db from "../../../../db/db.js";
import { sessions, users, user_password, two_fa_schema } from "../../../../db/index.js";
import { eq } from "drizzle-orm";
import { env } from "../../../../config/env.js";
import { saveSessions } from "../../utils/auth.utils.js";
import { generateOtp } from "../../utils/generate-otp.js";
import { emailQueue } from "../../../../jobs/queues/v1/email.queue.js";
import redis from "../../../../config/redis.js";
import { emailQueueV2 } from "../../../../jobs/queues/v2/email.queue.js";
import logger from "../../../../shared/logger/logger.js";

const clientUrl = env.CLIENT_URL;

export const loginWithPassword = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password || password === '' || password === null) {
    logger.warn({ module: "auth", controller: "auth_v2", subController: "loginWithPassword" }, "missing email or password");
    return res.status(400).json({
      success: false,
      msg: "Invalid details",
    });
  }

  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (!user) {
    logger.warn({ module: "auth", controller: "auth_v2", subController: "loginWithPassword" }, "login failed: user not found");
    return res.status(400).json({
      success: false,
      msg: "Invalid email or password",
    });
  }

  // Fetch password from user_password table
  const [pwRow] = await db.select().from(user_password).where(eq(user_password.user_id, user.id));
  

  if (!pwRow?.hashPassword) {
    logger.warn({ module: "auth", controller: "auth_v2", subController: "loginWithPassword", userId: user.id }, "password login not configured for user");
    return res.status(400).json({
        success : false,
        msg : "Password login not available for this account, Please use Google auth"
    })
  }

  const isValid = await argon2.verify(pwRow.hashPassword, password);

  if (!isValid) {
    logger.warn({ module: "auth", controller: "auth_v2", subController: "loginWithPassword", userId: user.id }, "invalid password attempt");
    return res.status(400).json({
      success: false,
      msg: "Invalid email or password",
    });
  }

  // Fetch 2FA status from two_fa_schema table
  const [twoFaRow] = await db.select().from(two_fa_schema).where(eq(two_fa_schema.user_id, user.id));

  if (twoFaRow?.twoFactorEnabled) {
    req.session.pendingUserId = user.id;
    await new Promise((resolve) => req.session.save(resolve));
    logger.info({ module: "auth", controller: "auth_v2", subController: "loginWithPassword", userId: user.id }, "2fa challenge required for login");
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
    logger.info({ module: "auth", controller: "auth_v2", subController: "loginWithPassword", userId: user.id }, "active session exists during password login");
    return res.status(200).json({
        success : false,
        msg : "Active session exists",
        frontendRedirectUrl : '/auth/active-session',
        isActiveSession : true
    })
  }

  logger.info({ module: "auth", controller: "auth_v2", subController: "loginWithPassword", userId: user.id }, "password login successful");

  return res.status(200).json({
    success : true,
    msg : "Login successfully",
    data : {
      name : user.name,
      email : user.email,
      twoFactorEnabled : twoFaRow?.twoFactorEnabled ?? false,
      hasPassword : !!pwRow?.hashPassword
    }
  })
};

export const forgotPassword = async(req : Request, res : Response)=>{

  const {email} = req.body;
  

  if(!email){
    logger.warn({ module: "auth", controller: "auth_v2", subController: "forgotPassword" }, "email missing in forgotPassword");
    return res.status(400).json({
      success : false,
      msg : "Invalid data"
    })
  }

  const [user] = await db.select().from(users).where(eq(users.email, email));

 if(!user){
    logger.info({ module: "auth", controller: "auth_v2", subController: "forgotPassword" }, "forgotPassword requested for unknown email");
    return res.status(200).json({
        success: true,
        msg: "If this email exists, OTP has been sent"
    })
}

  const secret = generateOtp(8);

  if(!secret){
    logger.error({ module: "auth", controller: "auth_v2", subController: "forgotPassword", userId: user.id }, "failed to generate password reset otp");
    throw Error("Internal server error")
  }

  await redis.set(`password:reset:${user.id}`, secret, 'EX', 600)
  req.session.pendingUserId = user.id;

  await emailQueueV2.add("password_reset_otp",{
    type : "password_reset_otp",
    to : user.email,
    name : user.name,
    otp : secret
  })

  logger.info({ module: "auth", controller: "auth_v2", subController: "forgotPassword", userId: user.id }, "password reset otp queued");

  return res.status(200).json({
    success : true,
    msg :"Password reset otp sent to email"
  })
}

export const resetPassword = async(req : Request, res : Response)=>{

  const {otp, password} = req.body;
  const device = req.headers['user-agent'];
  const ip = req.ip
  
  if(!otp || !password){
    logger.warn({ module: "auth", controller: "auth_v2", subController: "resetPassword" }, "missing otp or password");
    return res.status(400).json({
      success : false,
      msg : 'Invalid data'
    })
  }

  const userId = req.session.pendingUserId;

  if(!userId){
    logger.warn({ module: "auth", controller: "auth_v2", subController: "resetPassword" }, "pendingUserId missing in session");
    return res.status(403).json({
      success : false,
      msg : "Session expired..."
    })
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId))

  if(!user){
    logger.warn({ module: "auth", controller: "auth_v2", subController: "resetPassword", userId }, "user not found");
    return res.status(404).json({
      success : false,
      msg : "Invalid data"
    })
  }

  const secret = await redis.get(`password:reset:${userId}`);

  if(!secret){
    logger.warn({ module: "auth", controller: "auth_v2", subController: "resetPassword", userId }, "password reset otp expired");
    return res.status(410).json({
      success : false,
      msg : "Expired otp"
    })
  }

  if(secret !== otp){
    logger.warn({ module: "auth", controller: "auth_v2", subController: "resetPassword", userId }, "invalid password reset otp");
    return res.status(400).json({
      success : false,
      msg : 'Wrong otp'
    })
  }

  const hashPassword = await argon2.hash(password)

  // Upsert into user_password table
  await db.insert(user_password)
    .values({ user_id: userId, hashPassword })
    .onConflictDoUpdate({ target: user_password.user_id, set: { hashPassword, updated_at: new Date() } });

  await emailQueueV2.add('',{
    type : "password_reset_alert",
    to : user.email,
    name : user.name,
    meta : {
      ip : ip!,
      device : device!,
      time : new Date().toLocaleString()
    }
  })

 await redis.del(`password:reset:${userId}`);
 delete req.session.pendingUserId;

 logger.info({ module: "auth", controller: "auth_v2", subController: "resetPassword", userId }, "password reset successfully");

  return res.status(200).json({
    success : true,
    msg : "Password reset successfully"
  })
}
