import express from 'express'
import { login,register,callback,logout,refreshToken } from '../../controllers/auth/auth.controller.js'

const router = express.Router();

router.get('/login', login)
router.get('/register', register)
router.get('/callback', callback)
router.get('/logout', logout)
router.post('/refresh', refreshToken)


export default router;