import express from 'express'
import type { Request, Response, NextFunction } from 'express'

 import 'dotenv/config'
import cors from 'cors'
import authRouter from './modules/auth/auth.route.js'
import session from 'express-session'
 
import cookieParser from 'cookie-parser';
import userRouter from './modules/user/routes/user.routes.js'
import schedularRouter from './modules/automation/routes/automation.routes.js'
import { env } from './config/env.js';
 
import './config/redis.js'  
import './modules/automation/queue/worker.js'
import { startSchedular } from './modules/automation/schedular/schedular.service.js'

import   { generateWithGemini } from './modules/automation/service/ai/gemini.service.js'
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
app.use('/api/automation',schedularRouter)

app.get('/', (req, res)=>{
    res.send("Server is running")
})

 
app.get('/test-gemini', async(req, res)=>{
  res.send(await generateWithGemini('Hii', "AIzaSyB2ZnCmiPNjLqRU1H0GnK1vgLYbrRacR3I"))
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
 
startSchedular();

export default app