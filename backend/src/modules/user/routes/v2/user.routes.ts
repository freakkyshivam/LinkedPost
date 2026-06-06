import express from "express";
 
import {getMe } from "../../controller/v2/user.controller.js";
import { requireToken } from "../../../../shared/middlewares/auth.middleware.js";
import { asyncHandler } from "../../../../shared/utils/asyncHandler.js";

const router = express.Router();

router.get("/me", requireToken, asyncHandler(getMe));


export default router;
