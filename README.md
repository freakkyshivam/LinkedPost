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
- **Auto-Publish Cron** — Runs every minute, publishes drafts past the review window.
- **Scheduled Publishing** — Queue posts for a specific date/time, published to the minute.

### 📊 Dashboard
- **Post Management** — View all posts by status (draft, published, archived, failed) with pagination.
- **Analytics** — Track post performance and publishing activity.
- **Settings** — Manage writing style, preferences, draft schedule, password, and LinkedIn connection.
- **Onboarding** — Guided setup to capture role, focus, and goals for personalized generation.

---

## Project structure

Start the backend from `backend/` with `npm run dev`, or use `npm run build` followed by `npm start`. The same process serves HTTP and starts background work. Importing `app.ts` starts workers and registers cron jobs. Running another copy also starts those jobs.

| Under `backend/src/` | Responsibility |
|---|---|
| `server.ts`, `app.ts`, `health.ts` | HTTP listener, Express setup and dependency health checks |
| `api/v1/`, `api/v2/` | Route paths, middleware order and controller bindings |
| `modules/` | Auth, user, post, automation and notification logic, with separate controllers where contracts differ |
| `integrations/` | LinkedIn OAuth and posts, Google identity, four AI provider clients and the Nodemailer transport |
| `jobs/` | BullMQ queues, workers and cron schedulers grouped by role and version |
| `db/` | PostgreSQL connection and Drizzle schemas. The schema entry point remains `db/index.ts` |
| `config/`, `shared/` | Environment, Redis, Sentry, Express types, middleware, logging, rate limits, validators and utilities |

`integrations/social/linkedin/linkedin.oauth.ts` builds authorization URLs, exchanges codes and retrieves profiles. The V1 login and connection controllers choose their respective callback URLs, validate state and manage sessions, account linking and encrypted token storage.

`integrations/social/linkedin/linkedin.publisher.ts` sends the publish and delete requests. The automation and post services retain token lookup, expiry checks, decryption, ownership checks, database writes and application error handling. Both API versions still use the shared publishing service.

The insights service combines Gemini calls with prompt construction and persistence. Moving only its SDK calls would require splitting the service. Notification services and templates stay together under `modules/notifications/`.

See the [frontend structure and migration](frontend/README.md#project-structure) for screen ownership, shared components and the Vite entry point.

### Adding an API version

Add routes for the new contracts under `api/vN/` and mount them explicitly in `app.ts`. Reuse compatible module functions. Keep request validation, response shape, status codes and authorization specific to each contract. Add a separate controller or service only when behavior differs. Check all supported versions before changing shared behavior, especially login, token refresh, LinkedIn connection and publishing. A new route version does not require copying a feature, schema or worker.

<details>
<summary>Complete backend/src tree (124 files)</summary>

```text
backend/src/
├── api/
│   ├── v1/
│   │   ├── auth.routes.ts
│   │   ├── automation.routes.ts
│   │   └── user.routes.ts
│   └── v2/
│       ├── auth.routes.ts
│       ├── post.routes.ts
│       ├── two-fa.routes.ts
│       └── user.routes.ts
├── config/
│   ├── env.ts
│   ├── redis.ts
│   └── sentry.ts
├── db/
│   ├── schema/
│   │   ├── auth/
│   │   │   ├── v1/
│   │   │   │   ├── google_oauth.schema.ts
│   │   │   │   ├── linkedin_oauth.schema.ts
│   │   │   │   ├── session.schema.ts
│   │   │   │   └── user.schema.ts
│   │   │   ├── v2/
│   │   │   │   ├── backup_codes.schema.ts
│   │   │   │   ├── two_fa.schema.ts
│   │   │   │   └── user_password.schema.ts
│   │   │   └── index.ts
│   │   ├── automation/
│   │   │   ├── v1/
│   │   │   │   └── scheduler.schema.ts
│   │   │   └── index.ts
│   │   ├── linkedin/
│   │   │   ├── v1/
│   │   │   │   └── linkedin_tokens.schema.ts
│   │   │   ├── v2/
│   │   │   │   └── keys.schema.ts
│   │   │   └── index.ts
│   │   ├── post/
│   │   │   ├── v1/
│   │   │   │   ├── posts.schema.ts
│   │   │   │   └── topics.schema.ts
│   │   │   ├── v2/
│   │   │   │   ├── draft_tokens.schema.ts
│   │   │   │   └── posts_v2.schema.ts
│   │   │   └── index.ts
│   │   └── user/
│   │       ├── v2/
│   │       │   ├── user_insights.schema.ts
│   │       │   ├── user_persona.schema.ts
│   │       │   ├── user_preferences.schema.ts
│   │       │   ├── user_schedule.schema.ts
│   │       │   └── writing_style.schema.ts
│   │       └── index.ts
│   ├── db.ts
│   └── index.ts
├── integrations/
│   ├── ai/
│   │   ├── claude.service.ts
│   │   ├── gemini.service.ts
│   │   ├── groq.service.ts
│   │   └── openai.service.ts
│   ├── email/
│   │   └── nodemailer.ts
│   ├── identity/
│   │   └── google/
│   │       └── google.strategy.ts
│   └── social/
│       └── linkedin/
│           ├── linkedin.oauth.ts
│           └── linkedin.publisher.ts
├── jobs/
│   ├── queues/
│   │   ├── v1/
│   │   │   ├── email.queue.ts
│   │   │   └── post-generation.queue.ts
│   │   └── v2/
│   │       ├── auto-publish.queue.ts
│   │       ├── draft.queue.ts
│   │       ├── email.queue.ts
│   │       └── user-insights.queue.ts
│   ├── schedulers/
│   │   ├── v1/
│   │   │   ├── post-generation.cron.ts
│   │   │   └── token-expiry.cron.ts
│   │   └── v2/
│   │       ├── auto-publish.cron.ts
│   │       ├── draft-generation.cron.ts
│   │       └── scheduled-publish.cron.ts
│   └── workers/
│       ├── v1/
│       │   ├── email.worker.ts
│       │   └── post-generation.worker.ts
│       └── v2/
│           ├── auto-publish.worker.ts
│           ├── draft.worker.ts
│           ├── email.worker.ts
│           └── user-insights.worker.ts
├── modules/
│   ├── auth/
│   │   ├── controllers/
│   │   │   ├── v1/
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── connect-linkedin.controller.ts
│   │   │   │   ├── google.controller.ts
│   │   │   │   └── linkedin.controller.ts
│   │   │   └── v2/
│   │   │       ├── auth.controller.ts
│   │   │       ├── google.controller.ts
│   │   │       └── two-fa.controller.ts
│   │   ├── services/
│   │   │   └── two-fa.service.ts
│   │   ├── strategies/
│   │   │   └── linkedin.strategy.ts
│   │   └── utils/
│   │       ├── auth.utils.ts
│   │       ├── generate-otp.ts
│   │       ├── save-linkedin-tokens.ts
│   │       └── save-user-in-db.ts
│   ├── automation/
│   │   ├── constants/
│   │   │   └── v1/
│   │   │       ├── content-prompt.ts
│   │   │       └── learning-challenge-prompt.ts
│   │   ├── controllers/
│   │   │   └── v1/
│   │   │       └── scheduler.controller.ts
│   │   ├── services/
│   │   │   ├── v1/
│   │   │   │   └── content-generation.service.ts
│   │   │   ├── v2/
│   │   │   │   └── content-generation.service.ts
│   │   │   ├── insights.service.ts
│   │   │   └── linkedin-publish.service.ts
│   │   └── utils/
│   │       └── calculate-next-run-time.ts
│   ├── notifications/
│   │   ├── services/
│   │   │   ├── v1/
│   │   │   │   └── mail.service.ts
│   │   │   └── v2/
│   │   │       └── mail.service.ts
│   │   └── templates/
│   │       ├── v1/
│   │       │   └── email.templates.ts
│   │       └── v2/
│   │           ├── email.templates.ts
│   │           ├── post-failed.template.ts
│   │           ├── post-success.template.ts
│   │           └── review-draft.template.ts
│   ├── post/
│   │   ├── controllers/
│   │   │   ├── v1/
│   │   │   │   └── post.controller.ts
│   │   │   └── v2/
│   │   │       ├── delete.controller.ts
│   │   │       ├── draft.controller.ts
│   │   │       ├── generate.controller.ts
│   │   │       ├── post.controller.ts
│   │   │       └── publish.controller.ts
│   │   └── services/
│   │       ├── post.service.ts
│   │       ├── prompt.service.ts
│   │       └── token.service.ts
│   └── user/
│       └── controllers/
│           ├── v1/
│           │   ├── keys.controller.ts
│           │   ├── topic.controller.ts
│           │   └── user.controller.ts
│           └── v2/
│               ├── onboarding.controller.ts
│               ├── password.controller.ts
│               ├── scheduler.controller.ts
│               ├── user-preferences.controller.ts
│               ├── user.controller.ts
│               └── writing-style.controller.ts
├── shared/
│   ├── logger/
│   │   └── logger.ts
│   ├── middlewares/
│   │   └── auth.middleware.ts
│   ├── rate-limit/
│   │   └── auth-rate-limit.ts
│   ├── types/
│   │   ├── express.d.ts
│   │   └── session.d.ts
│   ├── utils/
│   │   ├── async-handler.ts
│   │   ├── cron-utils.ts
│   │   └── encrypt-decrypt-key.ts
│   └── validators/
│       ├── v1/
│       │   ├── keys.validator.ts
│       │   └── topic.validator.ts
│       └── v2/
│           ├── onboarding.validator.ts
│           ├── user-preferences.validator.ts
│           ├── user-schedule.validator.ts
│           └── writing-style.validator.ts
├── app.ts
├── health.ts
└── server.ts
```

</details>

<details>
<summary>Backend migration by file (67 moves)</summary>

Paths are relative to `backend/src/`. The last column counts updated import and re-export paths in each file. A zero means the file moved intact. The comparison starts after the V1 and V2 route migration.

| Previous path | Current path | Paths updated |
|---|---|---:|
| `api/v1/auth.routes.ts` | Unchanged | 2 |
| `api/v1/automation.routes.ts` | Unchanged | 2 |
| `api/v1/user.routes.ts` | Unchanged | 5 |
| `api/v2/auth.routes.ts` | Unchanged | 4 |
| `api/v2/post.routes.ts` | Unchanged | 1 |
| `api/v2/twoFa.routes.ts` | `api/v2/two-fa.routes.ts` | 3 |
| `api/v2/user.routes.ts` | Unchanged | 7 |
| `app.ts` | Unchanged | 11 |
| `config/nodemailer.ts` | `integrations/email/nodemailer.ts` | 1 |
| `config/redis.ts` | Unchanged | 1 |
| `health.ts` | Unchanged | 1 |
| `modules/auth/controllers/v1/auth.controller.ts` | Unchanged | 1 |
| `modules/auth/controllers/v1/connect.linkedin.controller.ts` | `modules/auth/controllers/v1/connect-linkedin.controller.ts` | 2 |
| `modules/auth/controllers/v1/google.controller.ts` | Unchanged | 4 |
| `modules/auth/controllers/v1/linkedin.controller.ts` | Unchanged | 4 |
| `modules/auth/controllers/v2/auth.controller.ts` | Unchanged | 4 |
| `modules/auth/controllers/v2/google.controller.ts` | Unchanged | 4 |
| `modules/auth/controllers/v2/twoFa.controller.ts` | `modules/auth/controllers/v2/two-fa.controller.ts` | 5 |
| `modules/auth/services/twoFa.service.ts` | `modules/auth/services/two-fa.service.ts` | 0 |
| `modules/auth/strategies/google.strategy.ts` | `integrations/identity/google/google.strategy.ts` | 1 |
| `modules/auth/strategies/linkedin.strategy.ts` | Unchanged | 2 |
| `modules/auth/utils/auth.utils.ts` | Unchanged | 1 |
| `modules/auth/utils/generate_otp.ts` | `modules/auth/utils/generate-otp.ts` | 0 |
| `modules/auth/utils/save_linkedin_tokens.ts` | `modules/auth/utils/save-linkedin-tokens.ts` | 1 |
| `modules/auth/utils/save_user_in_db.ts` | `modules/auth/utils/save-user-in-db.ts` | 1 |
| `modules/automation/constant/content-prompt.ts` | `modules/automation/constants/v1/learning-challenge-prompt.ts` | 0 |
| `modules/automation/constant/v1/content-prompt.ts` | `modules/automation/constants/v1/content-prompt.ts` | 0 |
| `modules/automation/queue/v1/queue.ts` | `jobs/queues/v1/post-generation.queue.ts` | 2 |
| `modules/automation/queue/v1/worker.ts` | `jobs/workers/v1/post-generation.worker.ts` | 7 |
| `modules/automation/queue/v2/auto-publish/auto.publish.queue.ts` | `jobs/queues/v2/auto-publish.queue.ts` | 2 |
| `modules/automation/queue/v2/auto-publish/auto.publish.worker.ts` | `jobs/workers/v2/auto-publish.worker.ts` | 8 |
| `modules/automation/queue/v2/draft/draft.queue.ts` | `jobs/queues/v2/draft.queue.ts` | 2 |
| `modules/automation/queue/v2/draft/draft.worker.ts` | `jobs/workers/v2/draft.worker.ts` | 8 |
| `modules/automation/queue/v2/user-insights/user_insights.queue.ts` | `jobs/queues/v2/user-insights.queue.ts` | 3 |
| `modules/automation/queue/v2/user-insights/user_insights.worker.ts` | `jobs/workers/v2/user-insights.worker.ts` | 3 |
| `modules/automation/schedular/v1/schedular.controller.ts` | `modules/automation/controllers/v1/scheduler.controller.ts` | 1 |
| `modules/automation/schedular/v1/schedular_crone.service.ts` | `jobs/schedulers/v1/post-generation.cron.ts` | 5 |
| `modules/automation/schedular/v2/auto_publish_cron.ts` | `jobs/schedulers/v2/auto-publish.cron.ts` | 4 |
| `modules/automation/schedular/v2/draft_generation_cron.ts` | `jobs/schedulers/v2/draft-generation.cron.ts` | 5 |
| `modules/automation/schedular/v2/scheduled_publish_cron.ts` | `jobs/schedulers/v2/scheduled-publish.cron.ts` | 5 |
| `modules/automation/service/ai/provider/claude.service.ts` | `integrations/ai/claude.service.ts` | 1 |
| `modules/automation/service/ai/provider/gemini.service.ts` | `integrations/ai/gemini.service.ts` | 1 |
| `modules/automation/service/ai/provider/groq.service.ts` | `integrations/ai/groq.service.ts` | 1 |
| `modules/automation/service/ai/provider/openai.service.ts` | `integrations/ai/openai.service.ts` | 1 |
| `modules/automation/service/ai/service/v1/content-generation.service.ts` | `modules/automation/services/v1/content-generation.service.ts` | 7 |
| `modules/automation/service/ai/service/v2/content_gene_v2.service.ts` | `modules/automation/services/v2/content-generation.service.ts` | 6 |
| `modules/automation/service/insights/insights.service.ts` | `modules/automation/services/insights.service.ts` | 4 |
| `modules/automation/service/linkedin/publish.service.ts` | `modules/automation/services/linkedin-publish.service.ts` | 4 |
| `modules/automation/utils/calculateNextRunTime.ts` | `modules/automation/utils/calculate-next-run-time.ts` | 0 |
| `modules/notifications/controller/v1/token_expire_mail.controller.ts` | `jobs/schedulers/v1/token-expiry.cron.ts` | 4 |
| `modules/notifications/queue/v1/queue.ts` | `jobs/queues/v1/email.queue.ts` | 3 |
| `modules/notifications/queue/v1/worker.ts` | `jobs/workers/v1/email.worker.ts` | 5 |
| `modules/notifications/queue/v2/queue.ts` | `jobs/queues/v2/email.queue.ts` | 3 |
| `modules/notifications/queue/v2/worker.ts` | `jobs/workers/v2/email.worker.ts` | 6 |
| `modules/notifications/service/v1/mail.service.ts` | `modules/notifications/services/v1/mail.service.ts` | 3 |
| `modules/notifications/service/v2/mail.v2.service.ts` | `modules/notifications/services/v2/mail.service.ts` | 6 |
| `modules/notifications/template/v1/email.templates.ts` | `modules/notifications/templates/v1/email.templates.ts` | 0 |
| `modules/notifications/template/v2/email.templates.v2.ts` | `modules/notifications/templates/v2/email.templates.ts` | 0 |
| `modules/notifications/template/v2/post_failed.template.v2.ts` | `modules/notifications/templates/v2/post-failed.template.ts` | 0 |
| `modules/notifications/template/v2/post_success.template.v2.ts` | `modules/notifications/templates/v2/post-success.template.ts` | 0 |
| `modules/notifications/template/v2/review_draft.template.v2.ts` | `modules/notifications/templates/v2/review-draft.template.ts` | 0 |
| `modules/post/controllers/v2/delete.controller.ts` | Unchanged | 2 |
| `modules/post/controllers/v2/draft.controller.ts` | Unchanged | 3 |
| `modules/post/controllers/v2/generate.controller.ts` | Unchanged | 2 |
| `modules/post/controllers/v2/post.controller.ts` | Unchanged | 3 |
| `modules/post/controllers/v2/publish.controller.ts` | Unchanged | 5 |
| `modules/post/service/post.service.ts` | `modules/post/services/post.service.ts` | 2 |
| `modules/post/service/prompt.service.ts` | `modules/post/services/prompt.service.ts` | 0 |
| `modules/post/service/token.service.ts` | `modules/post/services/token.service.ts` | 1 |
| `modules/user/controller/v1/keys.controller.ts` | `modules/user/controllers/v1/keys.controller.ts` | 1 |
| `modules/user/controller/v1/post.controller.ts` | `modules/post/controllers/v1/post.controller.ts` | 4 |
| `modules/user/controller/v1/topic.controller.ts` | `modules/user/controllers/v1/topic.controller.ts` | 1 |
| `modules/user/controller/v1/user.controller.ts` | `modules/user/controllers/v1/user.controller.ts` | 2 |
| `modules/user/controller/v2/onboarding.controller.ts` | `modules/user/controllers/v2/onboarding.controller.ts` | 1 |
| `modules/user/controller/v2/password.controller.ts` | `modules/user/controllers/v2/password.controller.ts` | 3 |
| `modules/user/controller/v2/schedular.controller.ts` | `modules/user/controllers/v2/scheduler.controller.ts` | 3 |
| `modules/user/controller/v2/user.controller.ts` | `modules/user/controllers/v2/user.controller.ts` | 4 |
| `modules/user/controller/v2/user_preferences.controller.ts` | `modules/user/controllers/v2/user-preferences.controller.ts` | 2 |
| `modules/user/controller/v2/writing_style.controller.ts` | `modules/user/controllers/v2/writing-style.controller.ts` | 2 |
| `server.ts` | Unchanged | 1 |
| `shared/@types/express.d.ts` | `shared/types/express.d.ts` | 0 |
| `shared/@types/session.d.ts` | `shared/types/session.d.ts` | 0 |
| `shared/middlewares/auth.middleware.ts` | Unchanged | 1 |
| `shared/pino/logger.ts` | `shared/logger/logger.ts` | 0 |
| `shared/rateLimit/auth-rate-limit.ts` | `shared/rate-limit/auth-rate-limit.ts` | 0 |
| `shared/utils/asyncHandler.ts` | `shared/utils/async-handler.ts` | 0 |
| `shared/utils/cron_utils.ts` | `shared/utils/cron-utils.ts` | 0 |
| `shared/validators/v2/user_preferences.validator.ts` | `shared/validators/v2/user-preferences.validator.ts` | 0 |
| `shared/validators/v2/user_schedule.validator.ts` | `shared/validators/v2/user-schedule.validator.ts` | 0 |
| `shared/validators/v2/writing_style.validator.ts` | `shared/validators/v2/writing-style.validator.ts` | 0 |

</details>

## 💻 Tech Stack

### Frontend
React 18, TypeScript, Vite, TailwindCSS 3, React Router 6, Zustand, React Hook Form + Zod, Radix UI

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

---

## 📡 API Reference

All original 26 V1 and 35 V2 operations remain active. Authenticated model discovery adds one V1 operation (62 total). V1 supplies LinkedIn login and connection, session refresh, logout, API keys, topic management and scheduling. The tables below cover V2. See [the V1 and V2 route files](backend/src/api/) for the exact registrations.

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
| `POST` | `/set-password/request-otp` | ✅ | Request an OTP |
| `POST` | `/set-password` | ✅ | Set a password |
| `PATCH` | `/update-password` | ✅ | Update a password |

### Posts — `/api/v2/posts`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/generate` | ✅ | Generate AI draft from profile |
| `POST` | `/` | ✅ | Save a manually written draft |
| `GET` | `/` | ✅ | List user posts (paginated) |
| `GET` | `/:postId` | ✅ | Get single post details |
| `POST` | `/:postId/publish` | ✅ | Publish draft to LinkedIn |
| `DELETE` | `/:postId` | ✅ | Soft-delete post + remove from LinkedIn |
| `POST` | `/:postId/archive` | ✅ | Archive a post |
| `POST` | `/:postId/unarchive` | ✅ | Restore an archived post |
| `POST` | `/:postId/review/email` | ✅ | Email a review link |
| `POST` | `/:postId/review-email` | ✅ | Alternate review email path |
| `PATCH` | `/:postId/review` | ✅ | Edit a review |

### Magic Link Review — `/api/v2/posts/review` (no auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/review/:token` | Fetch draft via magic link |
| `PATCH` | `/review/:token` | Edit draft content via magic link |
| `POST` | `/review/:token/publish` | Publish draft via magic link |

---

## 🔄 Background Jobs

### Queues and schedulers

Queue producers live under `jobs/queues/`. Consumers live under `jobs/workers/`. The five scheduler functions under `jobs/schedulers/` are invoked by `app.ts`.

| Queue | Producer and schedule | Job ID |
|---|---|---|
| `post-generation` | V1 due topics checked every minute | BullMQ default |
| `email-send` | V1 notifications, V2 Google welcome email and daily token check at `0 9 * * *` | BullMQ default |
| `draft-generation-v2` | Due user schedules checked every minute | `gen_${userId}_${date}` |
| `email-queue-v2` | V2 reviews, security and publishing notifications | BullMQ default |
| `auto-publish-v2` | Expired draft reviews and scheduled posts checked every minute | `auto_${postId}` or `sched_${postId}` |
| `user_insights` | Published content queued for writing insights | BullMQ default |

The normal startup path loads five consumers. The existing `user-insights.worker.ts` file is outside that path. Its queue is still populated.

### Email Types

| Type | Trigger |
|------|---------|
| `welcome` | New user registration |
| `password_reset_otp` | Forgot password request |
| `password_reset_alert` | Password successfully reset |
| `2fa_enabled_alert` | 2FA activated |
| `2fa_disabled_otp` | OTP to confirm 2FA disable |
| `review_draft` | New AI draft ready for review (magic link) |
| `post_success_v2` | Post successfully published to LinkedIn |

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
| `backup_codes` | SHA-256 hashed backup codes with used flag |

### User Profile & Preferences

| Table | Purpose |
|-------|---------|
| `user_persona` | Role, focus, goal, onboarding status |
| `writing_style` | Tone, post length, language, hashtags, emoji |
| `user_preferences` | Auto-publish, review window hours, email notifications |
| `user_schedule` | Frequency, time zone and next run |
| `user_insights` | AI-generated writing profile |

### Content

| Table | Purpose |
|-------|---------|
| `topics` | V1 learning topics |
| `scheduler` | V1 topic schedules |
| `posts` | V1 topic posts |
| `posts_v2` | Generated + final content, status, images, LinkedIn URN |
| `draft_tokens` | Magic link tokens (hashed, one-time, TTL) |
| `keys` | Encrypted AI provider keys (OpenAI, Gemini, Anthropic, Groq) |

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
# Review the database upgrade instructions below before starting a new build.
npm run dev              # Start dev server
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env    # Set VITE_API_BASE_URL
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

### LinkedPost V2 stabilization

**Sessions.** On startup, the browser checks V2 `/user/me`. When the access JWT expires, the shared client uses V1 `/auth/refresh` and retries once. Previously startup used a separate client without refresh and the refresh request could wait on itself. Web Locks coordinate tabs when available. PostgreSQL locks serialize login and rotation. Only one refresh can replace a given SID. Refresh JWTs stay server-side. Both cookies are HttpOnly with path `/`, host-only scope, development Lax and production Secure + SameSite=None. Use HTTPS and deploy the client and API under the same site when possible because browsers can block third-party cookies. Cookie expiry follows JWT expiry, with the existing 30-day session cap. Redis caches profile data only after authorization. A new device must authenticate, complete any required 2FA and explicitly replace the session. Logout revokes the stored SID.

**LinkedIn deletion.** The V2 flow used a [deprecated version](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/migrations?view=li-lms-2026-06), checked credentials even for drafts and lost the URN on review-link publication. No retained provider response identifies the exact cause of the reported incident. The [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2026-08) now receives an encoded share or UGC URN with version `202611` and the Rest.li DELETE method. Review this pin before its sunset. A 204 confirms removal, including an already-deleted UGC post. An ambiguous 404 leaves the row intact. Older published rows without a URN need manual reconciliation. Draft deletion clears the schedule and consumes outstanding review tokens. Queued jobs recheck the row under lock before publishing. A remote success followed by a database failure still requires reconciliation because the two systems cannot commit atomically.

**Content models.** Open API Keys, choose a provider, supply a key for a new provider, then load models or enter an exact custom ID. Save checks model metadata without generating content. Leave the key blank to retain it. Discovery is user-initiated with results held in the editor until the provider or key changes. It uses the [OpenAI](https://developers.openai.com/api/reference/resources/models/methods/list), [Gemini](https://ai.google.dev/api/models), [Claude](https://platform.claude.com/docs/en/api/models/list) and [Groq](https://console.groq.com/docs/api-reference) metadata APIs. Listing and retrieval permissions may differ from generation permissions. Gemini exposes generation methods. Other providers can omit capability fields, so filtered suggestions and metadata checks cannot guarantee text output. Custom IDs also require metadata access. A retired or incompatible selection produces an error or scheduled failure notification. No model substitution occurs. V1 jobs use the model captured at enqueue time. Older queued jobs and rows without a selection use the same original defaults as V2.

| Provider | Original content default |
|---|---|
| OpenAI | `gpt-4o-mini` |
| Gemini | `gemini-2.0-flash-lite` |
| Claude | `claude-haiku-4-5-20251001` |
| Groq | `openai/gpt-oss-20b` |

System insights still use the server Gemini key and `gemini-3.5-flash`. See [API examples](docs/API_DOCS.md#api-v1--keys-ai-api-keys).

### Database upgrade and rollback

1. Confirm the target, access permissions, PostgreSQL version and migration history with the operator. Stop writes and pause workers for the maintenance window. Use a trusted PostgreSQL service configuration, for example `PGSERVICE`, with credentials outside the command line. Verify the database with `psql -X -c "SELECT current_database(), current_user, inet_server_addr()"`.
2. Create a protected, encrypted-at-rest backup with `pg_dump -Fc -f linkedpost-before.dump`. Check `pg_restore --list linkedpost-before.dump` and test restoration into an empty isolated database with `pg_restore --exit-on-error -d linkedpost_restore_test linkedpost-before.dump`. Securely preserve the matching encryption secret separately. Record row counts and key IDs without printing credentials.
3. Review [0001_content_model.sql](backend/drizzle/0001_content_model.sql) on a restored copy first. It adds the missing scheduled enum value for older installs, adds nullable `keys.model_name`, and backfills only missing or blank selections. The original SQL predates unrelated auth schema changes. This migration deliberately leaves those differences untouched. Verify unique indexes on `google_oauth_token.user_id` and `linkedin_oauth_token.user_id` before rollout. Both account upserts require them. The original 0000 SQL lacks these indexes, so provision the verified application baseline before using a fresh install. The isolated OAuth tests supply the indexes as fixtures after testing the migration. Never apply an unreviewed schema push. If the database was created using push and has no matching Drizzle journal, reconcile the baseline with the operator before using the migrator.
4. Only on an explicitly approved target with matching journal history, run `npx --no-install drizzle-kit migrate` from backend with its verified `DATABASE_URL`. Recheck counts, IDs and encrypted values privately against the backup. Check for missing models with `SELECT count(*) FROM keys WHERE model_name IS NULL OR btrim(model_name) = ''`. Deploy matching application and worker builds after the migration.
5. To roll back the application, revert the build and retain the additive column and enum. The old build ignores the selection and uses its previous defaults. For data recovery, restore to a separate empty database, reconcile later writes and validate before an authorized cutover. Never overwrite a live database with the dump.

### Regression verification

Use Node 22.16 or compatible with experimental module mocks and PostgreSQL command-line tools on PATH (or set `PG_BIN` to the PostgreSQL bin directory). Run as a non-root user. Backend tests create and stop their own temporary loopback cluster. They substitute SDKs, HTTP, Redis and queues. Frontend tests use Vite and a mock Axios adapter.

```bash
cd backend
npm run test:run
cd ../frontend
npm run type-check
npm test
npm run build
```

The stabilization run passed 14 backend and 3 frontend tests, backend and frontend builds, route and handler registration for all 61 original operations, deletion and session scenarios, four model providers, manual and scheduled content, and preservation of records across all 19 tables in an isolated migration. The docs build, docs lint and Drizzle snapshot check passed. The frontend lint command still lacks a local ESLint installation and configuration. A temporary TypeScript-aware ESLint check reported one existing switch declaration in cron-utils.ts and three empty blocks in SettingsPage.tsx. Live verification remains separate.

### Manual verification before release

- In an approved staging environment, test password, Google and LinkedIn login, 2FA, browser restart, access expiry across two tabs, second-device conflict, termination and logout. Check cookie flags in development and production HTTPS.
- For each provider, test listing, custom IDs, changing a model with an existing key, invalid credentials and key rotation. Only with cost approval, generate a manual post and a scheduled draft. Confirm the review email and failure notification.
- With a designated test LinkedIn account and approval, publish from the dashboard and a review link. Check the stored URNs, remote deletion, local soft deletion, repeated deletion and permission errors. Cancel a scheduled draft before it runs and confirm no publication.
- Verify the migrated data and rollback rehearsal before enabling production workers.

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
