import express from 'express'
import { addTopic } from '../controller/topic.controller.js';

// import {requireToken} from '../../../shared/middlewares/auth.middleware.js'
const router  = express.Router();

// router.post('/topics', requireToken, addTopic )


export default router;