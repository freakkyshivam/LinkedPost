import express from 'express'
import cors from 'cors'
import authRouter from './modules/auth/auth.route.js'
import session from 'express-session'
import { requireSession, requireToken } from './shared/middlewares/auth.middleware.js';
import cookieParser from 'cookie-parser';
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
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use('/auth', authRouter)

app.get('/', (req, res)=>{
    res.send("Server is running")
})

// Protected page routes (session-based)
app.get('/dashboard', requireSession, (req, res) => {
  const user = (req.session as any).user;
  res.json({ message: `Welcome ${user?.name}!`, user });
});

 
 
app.get('/api/me', requireSession, (req, res) => {
 
  const user = (req.session as any).user;
  
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  res.json({ user });
});


export default app