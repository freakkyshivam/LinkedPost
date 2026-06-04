import express from 'express';
import { requireToken } from '../../../../shared/middlewares/auth.middleware.js';
import { asyncHandler } from '../../../../shared/utils/asyncHandler.js';

import {twoFactorSetUp,verifyTwoFactor} from '../../controllers/v2/twoFa.controller.js'

const router = express.Router();

// router.get("/google", initiateGoogle);
// router.get("/google/callback", asyncHandler(googleCallback));

// router.get("/linkedin", initiateLinkedIn);
// router.get("/linkedin/callback", asyncHandler(linkedinCallback));

router.post('/2fa/setup', requireToken, asyncHandler(twoFactorSetUp));
router.post('/2fa/setup/verify', requireToken, asyncHandler(verifyTwoFactor));

export default router