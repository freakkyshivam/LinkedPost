import express from 'express'
import { initiateGoogle, googleCallback,initiateLinkedIn, linkedinCallback, logout,refreshToken } from './auth.controller.js'

const router = express.Router();

router.get('/google', initiateGoogle);           
router.get('/google/callback', googleCallback);  
router.get('/linkedin', initiateLinkedIn);
router.get('/linkedin/callback', linkedinCallback);
router.get('/logout', logout)
router.post('/refresh', refreshToken)


export default router;