import express from 'express'
import { addTopic,getAllTopics,deleteTopic } from '../controller/topic.controller.js';
import { getMe } from '../controller/user.controller.js';
import { requireToken } from '../../../shared/middlewares/auth.middleware.js';

const router = express.Router();

router.get('/me', requireToken, getMe);
router.post('/topics', requireToken, addTopic)
router.get('/topics', requireToken, getAllTopics);
router.delete('/topics/:id', requireToken, deleteTopic);

export default router;