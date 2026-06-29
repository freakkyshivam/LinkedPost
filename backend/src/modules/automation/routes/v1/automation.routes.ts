
import express from 'express'
import { requireToken } from '../../../../shared/middlewares/auth.middleware.js';
import { asyncHandler } from '../../../../shared/utils/asyncHandler.js';
import { setScheduler,removeSchedule } from '../../schedular/v1/schedular.controller.js';
const router = express.Router();


router.post('/topics/:id/schedule',   requireToken, asyncHandler(setScheduler))
router.delete('/topics/:id/schedule', requireToken, asyncHandler(removeSchedule))




export default router;