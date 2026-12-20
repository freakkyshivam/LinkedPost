
import express from 'express'
import { requireToken } from '../../shared/middlewares/auth.middleware.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { setScheduler,removeSchedule } from '../../modules/automation/controllers/v1/scheduler.controller.js';
const router = express.Router();


router.post('/topics/:id/schedule',   requireToken, asyncHandler(setScheduler))
router.delete('/topics/:id/schedule', requireToken, asyncHandler(removeSchedule))




export default router;