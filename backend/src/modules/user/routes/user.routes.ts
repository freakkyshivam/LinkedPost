import express from "express";
import {
  addTopic,
  getAllTopics,
  deleteTopic,
} from "../controller/topic.controller.js";
import {
  addKeys,
  getApiKey,
  updateKey,
} from "../controller/keys.controller.js";
import { getAllSchedule, getMe } from "../controller/user.controller.js";
import { requireToken } from "../../../shared/middlewares/auth.middleware.js";

import { asyncHandler } from "../../../shared/utils/asyncHandler.js";

const router = express.Router();

router.get("/me", requireToken, asyncHandler(getMe));

// topics routes
router.post("/topics", requireToken, asyncHandler(addTopic));
router.get("/topics", requireToken, asyncHandler(getAllTopics));
router.delete("/topics/:id", requireToken, asyncHandler(deleteTopic));

//keys routes
router.post("/keys", requireToken, asyncHandler(addKeys));
router.get("/keys", requireToken, asyncHandler(getApiKey));
router.patch("/keys", requireToken, asyncHandler(updateKey));

//schedular
router.get('/schedule', requireToken, asyncHandler(getAllSchedule))

export default router;
