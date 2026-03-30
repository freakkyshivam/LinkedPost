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
- [ ] Connect AI provider using user's saved key (Gemini / OpenAI / Claude)
- [ ] Decrypt user's AI key before use
- [ ] Build prompt using user's topics
- [ ] Generate post content
- [ ] Save generated post to DB (draft status)
- [ ] `POST /api/user/posts/generate`
- [ ] `GET  /api/user/posts`
- [ ] `GET  /api/user/posts/:id`
- [ ] `PATCH /api/user/posts/:id` (edit content)
- [ ] `DELETE /api/user/posts/:id`

---

## ⏰ Post Scheduling
- [ ] Add `scheduled_at` field to posts table
- [ ] User picks date/time to publish
- [ ] Setup job scheduler (node-cron or BullMQ)
- [ ] Scheduler checks every minute for due posts
- [ ] `POST /api/user/posts/:id/schedule`
- [ ] `DELETE /api/user/posts/:id/schedule` (unschedule)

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
- [ ] `requireToken.test.ts`
  - [ ] No token → 401
  - [ ] No sid → 401
  - [ ] Expired token → 401
  - [ ] Invalid token → 401
  - [ ] Valid token + session → passes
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
- [ ] Posts list page
- [ ] Post editor (edit AI generated content)
- [ ] Schedule picker UI
- [ ] Publish button
- [ ] Post status badges (draft / scheduled / published / failed)
- [ ] Dashboard stats (total posts, published, scheduled)

---

## 🚀 Deployment
- [ ] Backend on Render / Railway
- [ ] Frontend on Vercel
- [ ] Production env variables
- [ ] SSL / HTTPS
- [ ] CORS updated for production URLs