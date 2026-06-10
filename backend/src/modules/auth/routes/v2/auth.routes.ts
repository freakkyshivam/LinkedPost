import express from 'express';
import { requireToken } from '../../../../shared/middlewares/auth.middleware.js';
import { asyncHandler } from '../../../../shared/utils/asyncHandler.js';

import {twoFactorSetUp,verifyTwoFactorSetup, verifyTwoFactorLogin,disableTwoFactor, requestTwoFactorDisabledOtp} from '../../controllers/v2/twoFa.controller.js'
import {initiateGoogle,googleCallback} from '../../controllers/v2/google.controller.js'

import {loginWithPassword, generateResetPasswordOtp, verifyResetPasswordOtpAndUpdatePassword} from '../../controllers/v2/auth.controller.js'

const router = express.Router();

router.get("/google", initiateGoogle);
router.get("/google/callback", asyncHandler(googleCallback));
 

router.post('/2fa/setup', requireToken, asyncHandler(twoFactorSetUp));
router.post('/2fa/setup/verify', requireToken, asyncHandler(verifyTwoFactorSetup));
router.post('/2fa/disable', requireToken, asyncHandler(disableTwoFactor));
router.post('/2fa/disable/request-otp',requireToken, asyncHandler(requestTwoFactorDisabledOtp));

router.post('/2fa/login/verify', asyncHandler(verifyTwoFactorLogin));

router.post('/login', asyncHandler(loginWithPassword));
router.post('/request/password/reset-otp', asyncHandler(generateResetPasswordOtp));
router.post('/verify/password/reset-otp', asyncHandler(verifyResetPasswordOtpAndUpdatePassword));


export default router