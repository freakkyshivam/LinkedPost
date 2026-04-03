
import express from 'express'
import { requireToken } from '../../../shared/middlewares/auth.middleware.js';
import { asyncHandler } from '../../../shared/utils/asyncHandler.js';
import { setScheduler,removeSchedule } from '../schedular/schedular.controller.js';
const router = express.Router();


router.post('/topics/:id/schedule',   requireToken, asyncHandler(setScheduler))
router.delete('/topics/:id/schedule', requireToken, asyncHandler(removeSchedule))


// // posts — user views only
// router.get('/posts',       requireToken, asyncHandler(getAllPosts))
// router.get('/posts/:id',   requireToken, asyncHandler(getPost))
// router.delete('/posts/:id',requireToken, asyncHandler(deletePost))

export default router;