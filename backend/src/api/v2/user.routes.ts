import express from "express";
 
import { requireToken } from "../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";


import {getMe} from "../../modules/user/controllers/v2/user.controller.js";

import {sendSetPasswordOtp, setPassword, updatePassword} from '../../modules/user/controllers/v2/password.controller.js'

import { onboarding } from "../../modules/user/controllers/v2/onboarding.controller.js";

import {getUserWritingStyle,updateWritingStyle} from '../../modules/user/controllers/v2/writing-style.controller.js'

import {getUserPreferences, updateUserPreferences} from '../../modules/user/controllers/v2/user-preferences.controller.js'
import { getUserSchedule, updateUserSchedule } from "../../modules/user/controllers/v2/scheduler.controller.js";
 
const router = express.Router();

router.get("/me", requireToken, asyncHandler(getMe));

// password endpoints
router.post("/set-password/request-otp", requireToken, asyncHandler(sendSetPasswordOtp));
router.post("/set-password", requireToken, asyncHandler(setPassword));
router.patch("/update-password", requireToken, asyncHandler(updatePassword));

//  onboarding endpoints
router.post('/onboarding',requireToken,asyncHandler(onboarding));

// writing style endpoints
router.get('/writing-style', requireToken, asyncHandler(getUserWritingStyle));
router.patch('/writing-style', requireToken, asyncHandler(updateWritingStyle));

// user preferences endpoints
router.get('/preferences', requireToken, asyncHandler(getUserPreferences))
router.patch('/preferences', requireToken, asyncHandler(updateUserPreferences));

 // user schedule
 router.get('/schedule', requireToken, asyncHandler(getUserSchedule));
 router.patch('/schedule', requireToken, asyncHandler(updateUserSchedule));
export default router;
