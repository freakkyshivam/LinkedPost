import express from "express";
import {
  addTopic,
  getAllTopics,
  deleteTopic,
} from "../controller/topic.controller.js";
import { saveKeys, getApiKey } from "../controller/keys.controller.js";
import { getAllSchedule, getMe, updateUser } from "../controller/user.controller.js";
import { requireToken } from "../../../shared/middlewares/auth.middleware.js";

import { getAllPosts, getPost, manualPublish, deletePost } from "../controller/post.controller.js";

import { asyncHandler } from "../../../shared/utils/asyncHandler.js";

const router = express.Router();

router.get("/me", requireToken, asyncHandler(getMe));
router.patch("/me", requireToken, asyncHandler(updateUser));

// topics routes
router.post("/topics", requireToken, asyncHandler(addTopic));
router.get("/topics", requireToken, asyncHandler(getAllTopics));
router.delete("/topics/:id", requireToken, asyncHandler(deleteTopic));

//keys routes
router.post("/keys", requireToken, asyncHandler(saveKeys));
router.get("/keys", requireToken, asyncHandler(getApiKey));

//schedular
router.get("/schedule", requireToken, asyncHandler(getAllSchedule));

// posts
router.get("/posts", requireToken, asyncHandler(getAllPosts));
router.get("/posts/:id", requireToken, asyncHandler(getPost));
router.post('/posts/:id/publish', requireToken, asyncHandler(manualPublish))
router.delete('/posts/:id',       requireToken, asyncHandler(deletePost))
export default router;
