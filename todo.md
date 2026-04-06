# LinkedIn Auto — Project TODO

## 🔐 Authentication
- [x] Google OAuth (manual flow)
- [ ] LinkedIn OAuth (manual flow)
- [x] Session management (create, rotate, terminate)
- [x] Single session enforcement (active session page)
- [x] Refresh token rotation
- [x] Auth middleware (`requireToken`)
- [x] Logout
- [x] `asyncHandler` wrapper
- [x] Global error handler

---

## 🗄️ Database
- [x] Users table
- [x] Sessions table
- [x] Topics table
- [x] Keys table
- [x] Posts table
   

---

## 🔑 API Keys
- [x] Save keys (upsert — create + update in one endpoint)
- [x] Encrypt keys (AES-256-GCM, per-user derived key)
- [x] Mask keys for display
- [x] Get keys (return masked only)
- [x] Support OpenAI, Gemini, Claude

---

## 📝 Topics
- [x] Add topic
- [x] Get all topics
- [x] Delete topic
- [x] Expiry date (days from today)
- [x] Zod validation

---

## 🤖 AI Post Generation
- [x] Connect AI provider using user's saved key (Gemini / OpenAI / Claude)
- [x] Decrypt user's AI key before use
- [x] Build prompt using user's topics
- [x] Generate post content
- [x] Save generated post to DB (draft status)
 

---

## ⏰ Post Scheduling
- [x] Add `scheduled_at` field to posts table
- [x] User picks date/time to publish
- [x] Setup job scheduler (node-cron or BullMQ)
- [x] Scheduler checks every minute for due posts
- [x] `POST /api/user/posts/:id/schedule`
- [x] `DELETE /api/user/posts/:id/schedule` (unschedule)

---

## 📤 Publish to LinkedIn
- [ ] LinkedIn API integration (using user's `linkedin_api_key`)
- [ ] Build publish service
- [ ] Handle publish success → update post status to `published`
- [ ] Handle publish failure → retry logic
- [ ] `POST /api/user/posts/:id/publish`
- [ ] Track publish history

---

## 🧪 Testing
- [x] `crypto.test.ts` (encrypt, decrypt, maskKey)
- [x] `auth.routes.test.ts` (Google redirect)
- [x] `validators.test.ts` (KeysValidators, topicValidators)
- [x] `requireToken.test.ts`
  - [x] No token → 401
  - [x] No sid → 401
  - [x] Expired token → 401
  - [x] Invalid token → 401
  - [x] Valid token + session → passes
- [ ] `keys.routes.test.ts`
  - [ ] No token → 401
  - [ ] Wrong AI key prefix → 400
  - [ ] Empty linkedin key → 400
  - [ ] Valid keys → 200
- [ ] `topics.routes.test.ts`
  - [ ] No token → 401
  - [ ] Empty topic name → 400
  - [ ] Expiry less than 1 → 400
  - [ ] Valid topic → 201
  - [ ] Get all topics → 200
  - [ ] Delete topic → 200
- [ ] `refreshToken.test.ts`
  - [ ] No sid → 401
  - [ ] Expired session → 401
  - [ ] Valid session → 200 + new cookies

---

## 🎨 Frontend
- [x] Login page (Google + LinkedIn buttons)
- [x] Active session page (terminate other device)
- [x] Dashboard layout
- [x] Topics page (add, list, delete)
- [x] API Keys page (view masked, update individually)
- [x] Posts list page
- [x] Schedule picker UI
- [x] Post status badges (draft / scheduled / published / failed)
- [x] Dashboard stats (total posts, published, scheduled)

---

## 🚀 Deployment
- [ ] Backend on Render / Railway
- [ ] Frontend on Vercel
- [ ] Production env variables
- [ ] SSL / HTTPS
- [ ] CORS updated for production URLs


## Project version 2

* Image generation (DALL-E / Stability AI)
* Image upload to LinkedIn
* Post analytics (views, likes, comments)
* Multiple LinkedIn accounts
* Post preview before publishing
* AI post editing before publish