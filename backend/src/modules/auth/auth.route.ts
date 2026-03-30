import express from "express";
import {
  initiateGoogle,
  googleCallback,
  initiateLinkedIn,
  linkedinCallback,
  logout,
  getActiveSession,
  terminateOther,
  refreshToken,
} from "./auth.controller.js";

import { asyncHandler } from "../../shared/utils/asyncHandler.js";

const router = express.Router();

 
router.get("/google", initiateGoogle);                           
router.get("/google/callback", asyncHandler(googleCallback));

router.get("/linkedin", initiateLinkedIn);                      
router.get("/linkedin/callback", asyncHandler(linkedinCallback));

router.get("/logout", asyncHandler(logout));

router.get("/active-session", asyncHandler(getActiveSession));
router.post("/terminate-other", asyncHandler(terminateOther));

router.post("/refresh", asyncHandler(refreshToken));

export default router;