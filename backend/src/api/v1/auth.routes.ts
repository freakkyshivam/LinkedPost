import express from "express";

import {
  initiateGoogle,
  googleCallback,
} from "../../modules/auth/controllers/v1/google.controller.js";
import {
  initiateLinkedIn,
  linkedinCallback,
} from "../../modules/auth/controllers/v1/linkedin.controller.js";
import {
  logout,
  getActiveSession,
  terminateOther,
  refreshToken,
} from "../../modules/auth/controllers/v1/auth.controller.js";

import {
  initiateLinkedInConnect,
  linkedinConnectCallback,
} from "../../modules/auth/controllers/v1/connect-linkedin.controller.js";

import { asyncHandler } from "../../shared/utils/async-handler.js";
import { requireToken } from "../../shared/middlewares/auth.middleware.js";

const router = express.Router();

router.get("/google", initiateGoogle);
router.get("/google/callback", asyncHandler(googleCallback));

router.get("/linkedin", initiateLinkedIn);
router.get("/linkedin/callback", asyncHandler(linkedinCallback));

router.get("/linkedin/connect", requireToken, initiateLinkedInConnect);
router.get("/linkedin/connect/callback", asyncHandler(linkedinConnectCallback));

router.get("/logout", asyncHandler(logout));

router.get("/active-session", asyncHandler(getActiveSession));
router.post("/terminate-other", asyncHandler(terminateOther));

router.post("/refresh", asyncHandler(refreshToken));

export default router;
