import express from "express";
 
import { requireToken } from "../../../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../../../shared/utils/asyncHandler.js";


import {getMe} from "../../controller/v2/user.controller.js";

import {sendSetPasswordOtp, setPassword, updatePassword} from '../../controller/v2/password.controller.js'

import { onboarding } from "../../controller/v2/onboarding.controller.js";

import {getUserWritingStyle,updateWritingStyle} from '../../controller/v2/writing_style.controller.js'

import {getUserPreferences, updateUserPreferences} from '../../controller/v2/user_preferences.controller.js'
import { deletePost, generatePost, getAllPosts, getPostsByIdAndUserId, publishPost } from "../../controller/v2/post.controller.js";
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

// post releted endpoints
router.get('/posts', requireToken, asyncHandler(getAllPosts))
router.get('/posts/:postId', requireToken, asyncHandler(getPostsByIdAndUserId))

router.post('/generate', requireToken, asyncHandler(generatePost));
router.post('/publish', requireToken, asyncHandler(publishPost));
router.delete('/delete/:postId', requireToken, asyncHandler(deletePost));
export default router;
