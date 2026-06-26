import express from "express";
 
import { requireToken } from "../../../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../../../shared/utils/asyncHandler.js";


import {getMe} from "../../controller/v2/user.controller.js";

import {sendSetPasswordOtp, setPassword, updatePassword} from '../../controller/v2/password.controller.js'

import { onboarding } from "../../controller/v2/onboarding.controller.js";

import {getUserWritingStyle,updateWritingStyle} from '../../controller/v2/writing_style.controller.js'
const router = express.Router();

router.get("/me", requireToken, asyncHandler(getMe));

router.post("/set-password/request-otp", requireToken, asyncHandler(sendSetPasswordOtp));
router.post("/set-password", requireToken, asyncHandler(setPassword));
router.patch("/update-password", requireToken, asyncHandler(updatePassword));

router.post('/onboarding',requireToken,asyncHandler(onboarding));

router.get('/writing-style', requireToken, asyncHandler(getUserWritingStyle));
router.patch('/writing-style', requireToken, asyncHandler(updateWritingStyle));

export default router;
