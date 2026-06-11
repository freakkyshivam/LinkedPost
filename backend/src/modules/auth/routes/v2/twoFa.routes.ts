import express from 'express';

import { requireToken } from "../../../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../../../shared/utils/asyncHandler.js";

import {
  twoFactorSetUp,
  verifyTwoFactorSetup,
  verifyTwoFactorLogin,
  disableTwoFactor,
  requestTwoFactorDisabledOtp,
} from "../../controllers/v2/twoFa.controller.js";

import { loginRateLimit,otpRateLimit,generalAuthRateLimit } from "../../../../shared/rateLimit/auth-rate-limit.js";

const router = express.Router();

router.post("/setup",generalAuthRateLimit, requireToken, asyncHandler(twoFactorSetUp));
router.post(
  "/setup/verify",
  otpRateLimit,
  requireToken,
  asyncHandler(verifyTwoFactorSetup),
);
router.post("/disable",generalAuthRateLimit, requireToken, asyncHandler(disableTwoFactor));
router.post(
  "/disable/request-otp",
  otpRateLimit,
  requireToken,
  asyncHandler(requestTwoFactorDisabledOtp),
);

router.post("/login/verify",loginRateLimit, asyncHandler(verifyTwoFactorLogin));


export default router;