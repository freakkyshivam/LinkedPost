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

## API Endpoints (Pending)

### Onboarding
- `POST /api/v2/user/onboarding` — profile + writing style save

### User Profile
- `GET /api/v2/user/profile` — profile fetch
- `PATCH /api/v2/user/profile` — profile update

### Writing Style
- `GET /api/v2/user/writing-style`
- `PATCH /api/v2/user/writing-style`

### User Preferences
- `GET /api/v2/user/preferences`
- `PATCH /api/v2/user/preferences`

### Posts
- `GET /api/v2/posts` — list all posts
- `GET /api/v2/posts/:id` — single post
- `PATCH /api/v2/posts/:id` — edit draft
- `DELETE /api/v2/posts/:id` — soft delete
- `POST /api/v2/posts/:id/publish` — manual publish

### Magic Link (no auth)
- `GET /api/v2/review/:token` — view draft
- `POST /api/v2/review/:token/publish` — publish via link

### Draft Generation
- `POST /api/v2/generate` — manual trigger

---

## Background Jobs (BullMQ)

| Queue | Purpose | JobId Pattern |
|-------|---------|---------------|
| `draft-generation-v2` | Generate post from user profile | `gen_${userId}_${date}` |
| `email-notification-v2` | Send magic link email | `email_${postId}` |
| `auto-publish-v2` | Auto publish after expiry | `auto_${postId}` |
| `publish-v2` | LinkedIn API call | `pub_${postId}` |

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
- [ ] Onboarding API
- [ ] User profile/preferences/writing style APIs
- [ ] Draft generation (manual trigger)
- [ ] Magic link flow
- [ ] Auto publish

### Phase 2
- [ ] GitHub integration
- [ ] User insights (AI analysis)
- [ ] Analytics dashboard
- [ ] Token/quota system
- [ ] Payment (Razorpay)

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
