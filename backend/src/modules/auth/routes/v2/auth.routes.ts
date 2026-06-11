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

const router = express.Router();

// # Google auth 
router.get("/google", initiateGoogle);
router.get("/google/callback", asyncHandler(googleCallback));

// # Two FA 
router.use('/2fa',twoFaRouter);
 
 
router.post(
  "/forgot-password",
  asyncHandler(forgotPassword),
);
router.post(
  "/reset-password",
  asyncHandler(resetPassword),
);

// email + password login routes
router.post("/login", asyncHandler(loginWithPassword));

export default router;
