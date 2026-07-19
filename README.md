# LinkedPost 🚀

**LinkedPost** is a full-stack, AI-powered LinkedIn content automation platform. It generates personalized posts based on your professional profile, sends you a magic-link email to review, and auto-publishes on your behalf — all running on a scalable background queue architecture.

---

## ✨ Features

### 🔐 Authentication & Security
- **Google OAuth** — One-click sign-in via Google.
- **Email + Password Login** — Traditional auth with Argon2 password hashing.
- **Two-Factor Authentication (2FA)** — TOTP-based setup with QR code, backup codes (SHA-256 hashed), OTP email verification for disabling.
- **Forgot / Reset Password** — OTP-based flow with Redis TTL and email alerts.
- **Session Management** — JWT access + refresh tokens with rotation, `httpOnly` SID cookies, active session detection, and remote session termination.
- **Rate Limiting** — Per-route rate limits on login, OTP, and general auth endpoints.
- **API Key Encryption** — AES-256-GCM encryption for stored AI provider keys.

### 🤖 AI Post Generation
- **Profile-Driven Context** — Posts generated from your role, focus area, goals, and writing style — not generic topics.
- **Multiple AI Providers** — OpenAI, Google Gemini, Anthropic Claude, and Groq.
- **Writing Style Control** — Configure tone (Professional / Casual / Technical / Storytelling / Motivational), post length, language (English / Hinglish), hashtag and emoji preferences.
- **User Insights** — AI-powered profile analysis to improve content relevance over time.

### ✉️ Magic Link Review Flow
- **Email-Based Review** — When a draft is generated, you receive a magic link email.
- **Token-Secured** — `crypto.randomBytes(32)` tokens, SHA-256 hashed in DB, one-time use with 24h TTL.
- **No Auth Required** — Review, edit, and publish posts directly from the email link.
- **Auto-Publish** — If enabled, posts publish automatically after the configurable review window expires.

### ⏰ Scheduling & Automation
- **Per-User Draft Schedule** — Configure which days and what time drafts should be generated.
- **Cron-Driven Generation** — `node-cron` triggers BullMQ jobs based on each user's schedule.
- **Auto-Publish Cron** — Runs every 15 minutes, publishes drafts past the review window.
- **Scheduled Publishing** — Queue posts for a specific date/time, published to the minute.

### 📊 Dashboard
- **Post Management** — View all posts by status (draft, published, archived, failed) with pagination.
- **Analytics** — Track post performance and publishing activity.
- **Settings** — Manage writing style, preferences, draft schedule, password, and LinkedIn connection.
- **Onboarding** — Guided setup to capture role, focus, and goals for personalized generation.

---

## 💻 Tech Stack

### Frontend
React 19, TypeScript, Vite, TailwindCSS 4, React Router 7, Zustand, React Hook Form + Zod, Radix UI

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js + Express 5 | API server |
| TypeScript | Type safety |
| PostgreSQL | Primary database |
| Drizzle ORM | Schema & queries |
| BullMQ + ioRedis | Background job queues |
| node-cron | Scheduled tasks |
| Argon2 | Password hashing |
| JWT (jsonwebtoken) | Token authentication |
| Nodemailer | Transactional emails |
| Zod | Env & input validation |

### Testing
| Technology | Purpose |
|-----------|---------|
| Vitest | Test runner |
| Supertest | HTTP integration tests |

---

## 📡 API Reference

All endpoints are prefixed with `/api/v2`.

### Auth — `/api/v2/auth`

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|------------|-------------|
| `GET` | `/google` | — | — | Initiate Google OAuth |
| `GET` | `/google/callback` | — | — | Google OAuth callback |
| `POST` | `/login` | — | `loginRateLimit` | Email + password login |
| `POST` | `/forgot-password` | — | `otpRateLimit` | Send password reset OTP |
| `POST` | `/reset-password` | — | `authRateLimit` | Reset password with OTP |

### 2FA — `/api/v2/auth/2fa`

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|------------|-------------|
| `POST` | `/setup` | ✅ | `generalAuthRateLimit` | Generate 2FA secret + QR code |
| `POST` | `/setup/verify` | ✅ | `otpRateLimit` | Verify TOTP & enable 2FA |
| `POST` | `/login/verify` | — | `loginRateLimit` | Verify TOTP/backup code during login |
| `POST` | `/disable` | ✅ | `generalAuthRateLimit` | Disable 2FA (password or OTP) |
| `POST` | `/disable/request-otp` | ✅ | `otpRateLimit` | Request OTP email to disable 2FA |

### User — `/api/v2/user`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/me` | ✅ | Get current user (Redis-cached) |
| `POST` | `/onboarding` | ✅ | Set up profile (role, focus, goal) |
| `GET` | `/writing-style` | ✅ | Fetch writing preferences |
| `PATCH` | `/writing-style` | ✅ | Update writing preferences |
| `GET` | `/preferences` | ✅ | Fetch automation preferences |
| `PATCH` | `/preferences` | ✅ | Update automation preferences |
| `GET` | `/schedule` | ✅ | Fetch draft generation schedule |
| `PATCH` | `/schedule` | ✅ | Update draft generation schedule |
| `POST` | `/change-password` | ✅ | Change password |
| `GET` | `/dashboard` | ✅ | Get dashboard analytics |

### Posts — `/api/v2/posts`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/generate` | ✅ | Generate AI draft from profile |
| `POST` | `/` | ✅ | Save a manually written draft |
| `GET` | `/` | ✅ | List user posts (paginated) |
| `GET` | `/:postId` | ✅ | Get single post details |
| `POST` | `/:postId/publish` | ✅ | Publish draft to LinkedIn |
| `DELETE` | `/:postId` | ✅ | Soft-delete post + remove from LinkedIn |

### Magic Link Review — `/api/v2/posts/review` (no auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/review/:token` | Fetch draft via magic link |
| `PATCH` | `/review/:token` | Edit draft content via magic link |
| `POST` | `/review/:token/publish` | Publish draft via magic link |

---

## 🔄 Background Jobs

### Queues (BullMQ + Redis)

| Queue | Purpose | Job ID Pattern |
|-------|---------|----------------|
| `draft-generation-v2` | Generate AI posts from user profile context | `gen_${userId}_${date}` |
| `email-notification-v2` | Send transactional emails | `email_${postId}` |
| `auto-publish-v2` | Auto-publish drafts after review window | `auto_${postId}` |
| `user-insights` | AI-powered user profile analysis | — |

### Cron Jobs

| Cron | Frequency | Purpose |
|------|-----------|---------|
| Draft Generation | Per-user configured | Triggers AI draft generation based on `draft_schedule` |
| Auto Publish | Every 15 minutes | Publishes drafts past review window (if auto-publish enabled) |
| Scheduled Publish | Every minute | Publishes posts scheduled for a specific time |

### Email Types

| Type | Trigger |
|------|---------|
| `welcome` | New user registration |
| `password_reset_otp` | Forgot password request |
| `password_reset_alert` | Password successfully reset |
| `2fa_enabled_alert` | 2FA activated |
| `2fa_disabled_otp` | OTP to confirm 2FA disable |
| `draft_review` | New AI draft ready for review (magic link) |
| `post_published` | Post successfully published to LinkedIn |

---

## 🗄️ Database Schema

### Core Tables

| Table | Purpose |
|-------|---------|
| `users` | Core user data (name, email, avatar) |
| `sessions` | JWT sessions with SID, refresh token, expiry |
| `user_password` | Argon2 hashed passwords |
| `google_oauth_token` | Google OAuth account linking |
| `linkedin_oauth_token` | LinkedIn OAuth account linking |
| `linkedin_tokens` | Encrypted LinkedIn API access tokens |

### Auth & Security

| Table | Purpose |
|-------|---------|
| `two_fa_schema` | 2FA enabled flag + TOTP secret |
| `backupCodesTable` | SHA-256 hashed backup codes with used flag |

### User Profile & Preferences

| Table | Purpose |
|-------|---------|
| `user_profile` | Role, focus, goal, onboarding status |
| `writing_style` | Tone, post length, language, hashtags, emoji |
| `user_preferences` | Auto-publish, review window hours, email notifications |
| `draft_schedule` | Enabled flag, generation time, active days (JSONB) |
| `user_insights` | AI-generated profile analysis (JSONB) |

### Content

| Table | Purpose |
|-------|---------|
| `posts_v2` | Generated + final content, status, images, LinkedIn URN |
| `draft_tokens` | Magic link tokens (hashed, one-time, TTL) |
| `api_keys` | Encrypted AI provider keys (OpenAI, Gemini, Anthropic, Groq) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL database
- Redis instance (for BullMQ queues)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env    # Configure all required values
npm run db:push          # Sync schema via Drizzle
npm run dev              # Start dev server
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env    # Set VITE_API_URL
npm run dev              # Start Vite dev server
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `SESSION_SECRET` | Express session secret (32+ chars) |
| `JWT_ACCESS_SECRET` | JWT access token secret (32+ chars) |
| `JWT_REFRESH_SECRET` | JWT refresh token secret (32+ chars) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | Google OAuth redirect URI |
| `LINKEDIN_CLIENT_ID` | LinkedIn OAuth client ID |
| `LINKEDIN_CLIENT_SECRET` | LinkedIn OAuth client secret |
| `LINKEDIN_REDIRECT_URI` | LinkedIn OAuth redirect URI |
| `LINKEDIN_CONNECT_REDIRECT_URI` | LinkedIn connect redirect URI |
| `SMTP_USER` | Email SMTP username |
| `SMTP_PASS` | Email SMTP password |
| `SENDER_EMAIL` | From address for emails |
| `ENCRYPTION_SECRET` | AES-256 encryption key (32+ chars) |
| `GEMINI_AI_API_KEY` | Google Gemini API key |

---

## 🧪 Testing

Tests cover auth utilities, OTP generation, 2FA service, auth controllers, and 2FA controller routes.

```bash
cd backend
npm run test          # Watch mode
npm run test:run      # Single run
npm run test:ui       # Vitest UI
```

---

## 🗺️ Roadmap

### Completed ✅
- [x] Email + password authentication
- [x] Two-factor authentication (TOTP + backup codes)
- [x] Forgot / reset password with OTP
- [x] Profile-driven AI post generation
- [x] Magic link review flow
- [x] Auto-publish with configurable review window
- [x] Per-user draft scheduling
- [x] User insights (AI analysis)
- [x] Dashboard analytics

### In Progress 🔧
- [ ] GitHub integration
- [ ] Logging & monitoring

### Future 🔮
- [ ] AI image generation for posts
- [ ] Multiple LinkedIn accounts per user
- [ ] Advanced post analytics (views, likes, comments )(if possible)
