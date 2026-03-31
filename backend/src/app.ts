import express from 'express'
import type { Request, Response, NextFunction } from 'express'

 import 'dotenv/config'
import cors from 'cors'
import authRouter from './modules/auth/auth.route.js'
import session from 'express-session'
 
import cookieParser from 'cookie-parser';
import userRouter from './modules/user/routes/user.routes.js'
import { env } from './config/env.js';

import { prompt } from './modules/automation/constant/content-prompt.js'
import generateContentUsingGemini from './modules/automation/service/content-generation/gemini.service.js'
import generateContentUsingOpenai from './modules/automation/service/content-generation/openai.service.js'
import generateContentUsingClaude from './modules/automation/service/content-generation/claude.service.js'
const app = express();



app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
  ],
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}))

app.use(express.urlencoded());
app.use(express.json());

app.use(cookieParser())
app.use(
  session({
    secret: env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use('/api/auth', authRouter)
app.use('/api/user',userRouter)

app.get('/', (req, res)=>{
    res.send("Server is running")
})

app.get('/test-gemini', async (req, res)=>{
  
const p = prompt("Backend development",2,"#60Backend","Beginner","developer/student");
const respons = await generateContentUsingGemini(p,process.env.GEMINI_TEST_KEY!)
    res.json({
      respons
    })
})

 
app.get('/test-openai', async (req, res)=>{
  
const p = prompt("Backend development",2,"#60Backend","Beginner","developer/student");
const respons = await generateContentUsingOpenai(p,process.env.OPENAI_TEST_KEY!)
    res.json({
      respons
    })
})

app.get('/test-claude', async (req, res)=>{
  
const p = prompt("Backend development",2,"#60Backend","Beginner","developer/student");
const respons = await generateContentUsingClaude(p,process.env.CLAUDE_TEST_KEY!)
    res.json({
      respons
    })
})

app.get('/test-error', (req, res, next) => {
  next(new Error('Test error'))  // manually trigger error handler
})

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('─────────────────────────────────')
  console.error('🔴 Error:', err.message)
  console.error('📍 Route:', req.method, req.originalUrl)
  console.error('📦 Body:', req.body)
  console.error('🔑 User:', (req as any).user?.id ?? 'unauthenticated')
  console.error('📚 Stack:', err.stack)
  console.error('─────────────────────────────────')

  return res.status(500).json({
    success: false,
    msg: err.message ?? 'Internal server error',
  })
})
 

export default app