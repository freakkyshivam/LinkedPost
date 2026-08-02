# LinkedPost V2 — Feature Plan & Tracker

## Core Vision
User ka profile fill karo → AI context samjhe → Automatic personalized posts generate ho → Magic link email aaye → User review kare → Auto publish ho.

V1 se fark: Generic topic-based posts nahi, user ke actual profile aur context se personalized posts.

---

## Database Schema (Completed ✅)

| Table | Purpose | Status |
|-------|---------|--------|
| `user_profile` | Role, focus, goal, onboarding status | ✅ Done |
| `posts_v2` | Generated + final content, status, images array | ✅ Done |
| `draft_tokens` | Magic link token (hashed, one-time, expiry) | ✅ Done |
| `user_preferences` | Auto publish, review window, email notifications | ✅ Done |
| `writing_style` | Tone, post length, language, hashtags, emoji | ✅ Done |

### Pending Tables
- `user_insights` — AI analysis data (Phase 2)


---

## Onboarding Flow

```
Login → Dashboard → Profile Complete karo → LinkedIn Connect → Remaining details fill karo → Ready
```

### Onboarding Fields (user fills once):
- **Role** (enum): Student, Developer, Job Seeker, Intern, HR, Founder, Freelancer, Other
- **Focus** (free text): "Backend development, DSA"
- **Goal** (free text): "Land a backend job by 2026"

### Writing Style (separate):
- **Tone** (enum): Professional, Casual, Technical, Storytelling, Motivational, Other
- **Post Length**: Short, Medium, Long
- **Language**: English, Hinglish
- **Hashtags**: enabled/disabled
- **Emoji**: enabled/disabled

---

## Magic Link Flow

```
Post generate ho → Save as draft → Email bhejo with magic link →
User click kare → Review/edit page → Publish kare
↓ (if no action)
Auto publish (if enabled) after review_window_hours
↓ (if disabled)
Archive
```

### Token Design:
- `crypto.randomBytes(32)` se generate
- SHA-256 hash DB mein store
- One-time use — `used_at` set ho jaye tab invalid
- TTL: 24 hours (configurable in user_preferences)

---

## API Endpoints (Completed ✅)

### Onboarding
- [x] `POST /api/v2/user/onboarding` — user_persona setup & default initialization

### User Settings & Style
- [x] `GET /api/v2/user/writing-style` — fetch writing preferences
- [x] `PATCH /api/v2/user/writing-style` — update writing preferences
- [x] `GET /api/v2/user/preferences` — fetch automation preferences
- [x] `PATCH /api/v2/user/preferences` — update automation preferences
- [x] `GET /api/v2/user/schedule` — fetch draft generation schedule
- [x] `PATCH /api/v2/user/schedule` — update draft generation schedule

### Posts
- [x] `POST /api/v2/posts/generate` — generate draft preview via AI
- [x] `POST /api/v2/posts` — save a manually written draft post
- [x] `GET /api/v2/posts` — list user posts (paginated)
- [x] `GET /api/v2/posts/:postId` — get single post details
- [x] `POST /api/v2/posts/:postId/publish` — publish draft to LinkedIn
- [x] `DELETE /api/v2/posts/:postId` — soft delete post from DB & live LinkedIn URN

### Magic Link / Token Review (no auth)
- [x] `GET /api/v2/posts/review/:token` — fetch draft details via email token link
- [x] `PATCH /api/v2/posts/review/:token` — edit draft content via token link
- [x] `POST /api/v2/posts/review/:token/publish` — publish draft to LinkedIn via token link

---

## Background Jobs (BullMQ)

| Queue | Purpose | JobId Pattern |
|-------|---------|---------------|
| `draft-generation-v2` | Generate post from user profile | `gen_${userId}_${date}` |
| `email-notification-v2` | Send magic link email | `email_${postId}`  optional| 
| `auto-publish-v2` | Auto publish after expiry | `auto_${postId}` |
 

---

## Post Generation Flow

```
Scheduler/Manual trigger →
Fetch user_profile + writing_style →
Build AI prompt →
Call AI API (Claude/OpenAI/Gemini) →
Save as draft in posts_v2 →
Generate magic link token →
Queue email notification →
User gets email with review link
```

### AI Prompt Template:
User ke profile se context banao:
- Role, Focus, Goal → Topic decide karo
- Tone, Length, Language → Format decide karo
- Hashtags/Emoji preference → Style decide karo

---

## Image Support
- Posts mein multiple images support (`images text[]`)
- Image upload → Store URL → Include in LinkedIn post
- Image generation (future — Phase 3)

---

## Phase Roadmap

### Phase 1 (Current — MVP)
- [x] Schema complete
- [x] Onboarding API
- [x] User profile/preferences/writing style APIs
- [x] Draft generation (manual trigger)
- [x] Magic link flow


### Phase 2
- [x] Auto publish
- [x] User insights (AI analysis)
- [x] Analytics dashboard
- [ ] GitHub integration
- [ ] Logging
- [ ] Monitoring


### Phase 3
- [ ] Image generation
- [ ] Multiple LinkedIn accounts
- [ ] Advanced analytics

---

## Key Design Decisions

1. **Magic link review** — User post approve kare before publish. Auto publish opt-in only.
2. **Soft delete** — Posts DB mein rehte hain, LinkedIn se delete alag API call.
3. **posts_v2 alag table** — V1 flow break nahi hoga.
4. **Writing style alag table** — Profile data aur content preferences separate concerns.
5. **No LinkedIn profile scraping** — API restricted hai, user manually fill karta hai.

---
