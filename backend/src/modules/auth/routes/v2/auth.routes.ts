import express from "express";
import { requireToken } from "../../../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../../../shared/utils/asyncHandler.js";

import {
  twoFactorSetUp,
  verifyTwoFactorSetup,
  verifyTwoFactorLogin,
  disableTwoFactor,
  requestTwoFactorDisabledOtp,
} from "../../controllers/v2/twoFa.controller.js";
import {
  initiateGoogle,
  googleCallback,
} from "../../controllers/v2/google.controller.js";

import {
  loginWithPassword,
  forgotPassword,
  resetPassword,
} from "../../controllers/v2/auth.controller.js";

import twoFaRouter from './twoFa.routes.js'

import { authRateLimit,loginRateLimit,otpRateLimit } from "../../../../shared/rateLimit/auth-rate-limit.js";

const router = express.Router();

// # Google auth 
router.get("/google", initiateGoogle);
router.get("/google/callback", asyncHandler(googleCallback));

// # Two FA 
router.use('/2fa',twoFaRouter);
 
 
router.post(
  "/forgot-password",otpRateLimit,
  asyncHandler(forgotPassword),
);
router.post(
  "/reset-password",authRateLimit,
  asyncHandler(resetPassword),
);

// email + password login routes
router.post("/login",loginRateLimit, asyncHandler(loginWithPassword));

export default router;
