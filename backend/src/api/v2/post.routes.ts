import express from 'express'

import { requireToken } from '../../shared/middlewares/auth.middleware.js'
import { asyncHandler } from '../../shared/utils/async-handler.js'

import { getAllPosts,getPostsByIdAndUserId,createPost,archivePost,unarchivePost,sendReviewEmail,manualReviewPost } from '../../modules/post/controllers/v2/post.controller.js';
import { publishPost } from '../../modules/post/controllers/v2/publish.controller.js';
import { deletePost } from '../../modules/post/controllers/v2/delete.controller.js';
import { generatePost } from '../../modules/post/controllers/v2/generate.controller.js';
import { getDraft, publishDraftViaToken, updateDraftViaToken } from '../../modules/post/controllers/v2/draft.controller.js';

const router = express.Router();

//  Generate Post route
router.post('/generate', requireToken, asyncHandler(generatePost))

// # Post releted endpoints
// create a manual post and saved into draft
router.post('/', requireToken, asyncHandler(createPost));
// get all posts
router.get('/', requireToken, asyncHandler(getAllPosts));
// get post by id
router.get('/:postId', requireToken, asyncHandler(getPostsByIdAndUserId));
// publish post on linkedin
router.post('/:postId/publish', requireToken, asyncHandler(publishPost));
// delete post from linkedin and soft delete from db
router.delete('/:postId', requireToken, asyncHandler(deletePost))
// archive post
router.post('/:postId/archive', requireToken, asyncHandler(archivePost))
// unarchive post
router.post('/:postId/unarchive', requireToken, asyncHandler(unarchivePost))
// send review email manually 
router.post('/:postId/review/email', requireToken, asyncHandler(sendReviewEmail))
router.post('/:postId/review-email', requireToken, asyncHandler(sendReviewEmail))
// manual review edit directly  
router.patch('/:postId/review', requireToken, asyncHandler(manualReviewPost))



// # Draft releted endpoints
router.get('/review/:token', asyncHandler(getDraft));
router.patch('/review/:token', asyncHandler(updateDraftViaToken));
router.post('/review/:token/publish', asyncHandler(publishDraftViaToken));

export default router;