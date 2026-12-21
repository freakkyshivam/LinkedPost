import express from "express";
import {
  addTopic,
  getAllTopics,
  deleteTopic,
} from "../../modules/user/controllers/v1/topic.controller.js";
import { saveKeys, discoverModels, getApiKey } from "../../modules/user/controllers/v1/keys.controller.js";
import { getAllSchedule, getMe, updateProfile } from "../../modules/user/controllers/v1/user.controller.js";
import { requireToken } from "../../shared/middlewares/auth.middleware.js";

import { getAllPosts, getPost, publishPost, deletePost, generateManualPost, manualPublish } from "../../modules/post/controllers/v1/post.controller.js";

import { asyncHandler } from "../../shared/utils/async-handler.js";

const router = express.Router();

router.get("/me", requireToken, asyncHandler(getMe));
router.patch("/me", requireToken, asyncHandler(updateProfile));

// topics routes
router.post("/topics", requireToken, asyncHandler(addTopic));
router.get("/topics", requireToken, asyncHandler(getAllTopics));
router.delete("/topics/:id", requireToken, asyncHandler(deleteTopic));

//keys routes
router.post("/keys/models", requireToken, asyncHandler(discoverModels));
router.post("/keys", requireToken, asyncHandler(saveKeys));
router.get("/keys", requireToken, asyncHandler(getApiKey));

//schedular
router.get("/schedule", requireToken, asyncHandler(getAllSchedule));

// posts
router.get("/posts", requireToken, asyncHandler(getAllPosts));
router.get("/posts/:id", requireToken, asyncHandler(getPost));
router.post('/posts/:id/publish', requireToken, asyncHandler(publishPost))
router.delete('/posts/:id',       requireToken, asyncHandler(deletePost))
router.post('/posts/generate',       requireToken, asyncHandler(generateManualPost))
router.post('/posts',requireToken,  asyncHandler(manualPublish))
export default router;
