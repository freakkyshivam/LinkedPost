import express from 'express'
import { addTopic,getAllTopics,deleteTopic } from '../controller/topic.controller.js';
import { addKeys,getApiKey, updateKey } from '../controller/keys.controller.js';
import { getMe } from '../controller/user.controller.js';
import { requireToken } from '../../../shared/middlewares/auth.middleware.js';

const router = express.Router();

router.get('/me', requireToken, getMe);

// topics routes
router.post('/topics', requireToken, addTopic)
router.get('/topics', requireToken, getAllTopics);
router.delete('/topics/:id', requireToken, deleteTopic);

//keys routes
router.post('/keys',requireToken,addKeys);
router.get('/keys',requireToken,getApiKey);
router.patch('/keys',requireToken,updateKey);

export default router;