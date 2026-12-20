import express from "express";
import { requireToken } from "../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";

import {
  twoFactorSetUp,
  verifyTwoFactorSetup,
  verifyTwoFactorLogin,
  disableTwoFactor,
  requestTwoFactorDisabledOtp,
} from "../../modules/auth/controllers/v2/two-fa.controller.js";
import {
  initiateGoogle,
  googleCallback,
} from "../../modules/auth/controllers/v2/google.controller.js";

import {
  loginWithPassword,
  forgotPassword,
  resetPassword,
} from "../../modules/auth/controllers/v2/auth.controller.js";

import twoFaRouter from './two-fa.routes.js'

import { authRateLimit,loginRateLimit,otpRateLimit } from "../../shared/rate-limit/auth-rate-limit.js";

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
