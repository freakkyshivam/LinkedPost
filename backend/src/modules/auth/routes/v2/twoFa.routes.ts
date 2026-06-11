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

const router = express.Router();

router.post("/setup", requireToken, asyncHandler(twoFactorSetUp));
router.post(
  "/setup/verify",
  requireToken,
  asyncHandler(verifyTwoFactorSetup),
);
router.post("/disable", requireToken, asyncHandler(disableTwoFactor));
router.post(
  "/disable/request-otp",
  requireToken,
  asyncHandler(requestTwoFactorDisabledOtp),
);

router.post("/login/verify", asyncHandler(verifyTwoFactorLogin));


export default router;