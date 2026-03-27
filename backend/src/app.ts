import express from 'express'
 import 'dotenv/config'
import cors from 'cors'
import authRouter from './modules/auth/auth.route.js'
import session from 'express-session'
 
import cookieParser from 'cookie-parser';
import userRouter from './modules/user/routes/user.routes.js'
import { env } from './config/env.js';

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
 

export default app