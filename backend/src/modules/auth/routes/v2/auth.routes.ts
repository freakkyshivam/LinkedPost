import express from 'express';
import { requireToken } from '../../../../shared/middlewares/auth.middleware.js';
import { asyncHandler } from '../../../../shared/utils/asyncHandler.js';

import {twoFactorSetUp,verifyTwoFactorSetup, verifyTwoFactorLogin,disableTwoFactor, requestTwoFactorDisabledOtp} from '../../controllers/v2/twoFa.controller.js'
import {initiateGoogle,googleCallback} from '../../controllers/v2/google.controller.js'

const router = express.Router();

router.get("/google", initiateGoogle);
router.get("/google/callback", asyncHandler(googleCallback));

// router.get("/linkedin", initiateLinkedIn);
// router.get("/linkedin/callback", asyncHandler(linkedinCallback));

router.post('/2fa/setup', requireToken, asyncHandler(twoFactorSetUp));
router.post('/2fa/setup/verify', requireToken, asyncHandler(verifyTwoFactorSetup));
router.post('/2fa/disable', requireToken, asyncHandler(disableTwoFactor));
router.post('/2fa/disable/request-otp',requireToken, asyncHandler(requestTwoFactorDisabledOtp));

router.post('/2fa/login/verify', asyncHandler(verifyTwoFactorLogin));


export default router