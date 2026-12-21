# 📘 LinkedPost — Complete API Documentation

> **Base URL:** `http://localhost:3000` (development) | Production URL from env `CLIENT_URL`  
> **All API routes are prefixed with `/api`**  
> **Authentication:** Cookie-based (`access_token` + `sid` cookies) via `requireToken` middleware

---

## 📑 Table of Contents

- [Authentication Overview](#authentication-overview)
- [API V1 — Auth](#api-v1--auth)
- [API V1 — User](#api-v1--user)
- [API V1 — Topics](#api-v1--topics)
- [API V1 — Keys (AI API Keys)](#api-v1--keys-ai-api-keys)
- [API V1 — Posts](#api-v1--posts)
- [API V1 — Scheduler (Automation)](#api-v1--scheduler-automation)
- [API V2 — Auth](#api-v2--auth)
- [API V2 — Two-Factor Authentication (2FA)](#api-v2--two-factor-authentication-2fa)
- [API V2 — User](#api-v2--user)
- [API V2 — Posts & Draft Review](#api-v2--posts--draft-review)
- [Common Error Responses](#common-error-responses)
- [Rate Limiting](#rate-limiting)

---

## Authentication Overview

Both cookies are HttpOnly and host-only with path `/`. Production requires HTTPS and uses Secure with SameSite=None. Development uses SameSite=Lax. On startup, a failed V2 profile check can trigger one coordinated V1 refresh and retry. The JWT subject must match the session owner. Login locks the user row to enforce a single valid session. Login conflicts are recorded only after required 2FA succeeds.

| Cookie | Description |
|---|---|
| `access_token` | Short-lived JWT — used to identify the user on every request |
| `sid` | Session ID — validated against DB to confirm the session is active |

The `requireToken` middleware:
1. Reads `access_token` from cookies → verifies JWT signature
2. Reads `sid` from cookies → checks session exists in DB and hasn't expired
3. Attaches `req.user = { id, email }` to the request

If either cookie is missing or invalid, the request returns `401 Unauthorized`.

---

## API V1 — Auth

**Base Path:** `/api/v1/auth`

---

### `GET /api/v1/auth/google`

**Purpose:** Initiates Google OAuth 2.0 login flow.

**How it works:**
1. Generates a random CSRF `state` token and saves it to the session
2. Builds a Google authorization URL (requesting `profile`, `email`, `openid` scopes)
3. Redirects the browser to Google's OAuth consent page

**Auth Required:** No  
**Request Params / Body:** None  
**Returns:** `302 Redirect` to Google OAuth page

---

### `GET /api/v1/auth/google/callback`

**Purpose:** Google OAuth callback — completes the login after Google redirects back.

**How it works:**
1. Validates the `state` param against session (CSRF protection)
2. Exchanges the `code` for a Google access token
3. Fetches user info from Google (`name`, `email`, `picture`, `id`)
4. Creates or finds the user in the database
5. If the user already has an active session on another device → redirects to active-session page
6. If new user → sends a welcome email via the email queue
7. Creates session, sets `access_token` + `sid` cookies
8. Redirects to `/dashboard`

**Auth Required:** No  
**Query Params (from Google):**

| Param | Type | Description |
|---|---|---|
| `code` | string | Authorization code from Google |
| `state` | string | CSRF state token |
| `error` | string | OAuth error (if any) |

**Returns:**
- `302 Redirect` to `/dashboard` on success
- `302 Redirect` to `/login?error=...` on failure
- `302 Redirect` to `/auth/active-session` if another session already exists

---

### `GET /api/v1/auth/linkedin`

**Purpose:** Initiates LinkedIn OAuth 2.0 login flow.

**How it works:**
1. Generates a random CSRF `state` token, saves it to session
2. Builds a LinkedIn authorization URL (scopes: `openid profile email w_member_social`)
3. Redirects to LinkedIn's OAuth consent page

**Auth Required:** No  
**Request Params / Body:** None  
**Returns:** `302 Redirect` to LinkedIn OAuth page

---

### `GET /api/v1/auth/linkedin/callback`

**Purpose:** LinkedIn OAuth callback — completes LinkedIn login.

**How it works:**
1. Validates `state` (CSRF check)
2. Exchanges `code` for a LinkedIn access token
3. Fetches LinkedIn user info (`name`, `email`, `picture`, `sub/linkedinId`)
4. Creates or finds the user in DB
5. Saves the LinkedIn access token (encrypted) + expiry in `linkedin_tokens` table
6. If active session exists on another device → redirects to active-session page
7. If new user → sends welcome email
8. Creates session, sets cookies, redirects to `/dashboard`

**Auth Required:** No  
**Query Params (from LinkedIn):**

| Param | Type | Description |
|---|---|---|
| `code` | string | Authorization code from LinkedIn |
| `state` | string | CSRF state token |
| `error` | string | OAuth error (if any) |

**Returns:**
- `302 Redirect` to `/dashboard` on success
- `302 Redirect` to `/login?error=...` on failure
- `302 Redirect` to `/auth/active-session` if duplicate session detected

---

### `GET /api/v1/auth/linkedin/connect`

**Purpose:** Connects a LinkedIn account to an **existing logged-in** user (account linking, not login).

**How it works:**
1. Confirms the user is authenticated
2. Saves `req.user.id` into `session.pendingUserId`
3. Initiates LinkedIn OAuth with a **different redirect URI** (`LINKEDIN_CONNECT_REDIRECT_URI`) than the login flow
4. Redirects to LinkedIn consent page

**Auth Required:** Yes (`requireToken`)  
**Request Params / Body:** None  
**Returns:** `302 Redirect` to LinkedIn OAuth page

---

### `GET /api/v1/auth/linkedin/connect/callback`

**Purpose:** Handles the OAuth callback specifically for **connecting LinkedIn** to an existing account.

**How it works:**
1. Validates CSRF state
2. Retrieves `pendingUserId` from session
3. Exchanges code for LinkedIn access token
4. Fetches LinkedIn user info, verifies the LinkedIn email matches the app account email
5. Saves the LinkedIn token to the DB
6. Updates the user record with `linkedin_id`
7. Cleans session state, redirects to settings page

**Auth Required:** No (uses session `pendingUserId`)  
**Query Params (from LinkedIn):**

| Param | Type | Description |
|---|---|---|
| `code` | string | Authorization code |
| `state` | string | CSRF state |
| `error` | string | OAuth error (if any) |

**Returns:**
- `302 Redirect` to `/dashboard/settings?linkedin=connected` on success
- `302 Redirect` to `/dashboard/settings?error=...` on failure (email_mismatch, missing_params, etc.)

---

### `GET /api/v1/auth/logout`

**Purpose:** Logs the user out — clears session and cookies.

**How it works:**
1. Deletes the session record from the DB using the `sid` cookie
2. Destroys the express session
3. Clears `sid` and `access_token` cookies
4. Redirects to `/`

**Auth Required:** No (uses cookie directly)  
**Request Params / Body:** None  
**Returns:** `302 Redirect` to `/`

---

### `GET /api/v1/auth/active-session`

**Purpose:** Returns info about the existing active session when a user tries to log in from a second device.

**How it works:**
1. Reads the verified login conflict from the Express session
2. Queries the DB for that user's current session
3. Returns device/IP/timestamp info so the user can decide what to do

**Auth Required:** No (uses session state)  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "data": {
    "device": "Mozilla/5.0 ...",
    "ip": "192.168.1.1",
    "started": "2024-01-01T10:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Session info returned |
| `403` | No pending login in session |
| `404` | No active session found for user |

---

### `POST /api/v1/auth/terminate-other`

**Purpose:** Terminates the other existing session and logs in as the current user (resolves the active-session conflict).

**How it works:**
1. Checks the verified login conflict and the original session start time
2. Deletes all sessions for that user from the DB
3. Creates a new session for the current login attempt
4. Redirects to dashboard

**Auth Required:** No (uses session state)  
**Request Params / Body:** None  
**Returns:** `302 Redirect` to `/dashboard`

| Status | Meaning |
|---|---|
| `302` | Success — session terminated, redirected |
| `403` | No pending login in session |
| `404` | User not found |

---

### `POST /api/v1/auth/refresh`

**Purpose:** Rotates the access token using the stored refresh token (silent token refresh).

**How it works:**
1. Reads `sid` from cookies
2. Looks up the session in DB
3. Verifies the session's `refresh_token` (JWT)
4. Generates a new `access_token`, `refresh_token`, and `sid`
5. Updates the session record in DB
6. Sets new cookies on the response

**Auth Required:** No (uses `sid` cookie directly)  
**Request Params / Body:** None  
**Returns:**
```json
{ "success": true, "msg": "Token rotated" }
```

| Status | Meaning |
|---|---|
| `200` | Tokens rotated successfully |
| `401` | `sid` missing / session not found / session expired |
| `500` | Internal error |

---

## API V1 — User

**Base Path:** `/api/v1/user`  
**All routes require authentication** (`requireToken`)

---

### `GET /api/v1/user/me`

**Purpose:** Returns the currently authenticated user's profile and account status.

**How it works:**
1. Reads `req.user.id` from the JWT payload
2. Fetches user record (`id`, `name`, `email`, `avatar`, `createdAt`)
3. Checks if the user has a valid LinkedIn token (not expired)
4. Checks if the user has saved any AI API keys
5. Returns a combined data object

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://...",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "isLinkedInConnected": true,
    "hasApiKeys": false
  }
}
```

---

### `PATCH /api/v1/user/me`

**Purpose:** Updates the user's profile (name and/or avatar).

**Auth Required:** Yes  
**Request Body:**

```json
{
  "name": "New Name",
  "avatar": "https://new-avatar-url.com/img.jpg"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | Optional | New display name |
| `avatar` | string | Optional | New avatar URL |

> At least one of `name` or `avatar` must be provided.

**Returns:**
```json
{ "success": true, "msg": "User updated successfully" }
```

| Status | Meaning |
|---|---|
| `200` | Profile updated |
| `400` | Nothing to update (both fields missing) |
| `401` | Unauthorized |

---

### `GET /api/v1/user/schedule`

**Purpose:** Returns all active/inactive schedules for the authenticated user.

**How it works:**
1. Joins the `scheduler` table with `topics` on `topic_id`
2. Returns schedule details with topic name for display

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "results": [
    {
      "id": "uuid",
      "topicId": "uuid",
      "topicName": "AI Trends",
      "schedule_option": "daily",
      "time": "2024-01-02T09:00:00.000Z",
      "hour": 9,
      "minute": 0,
      "isActive": true
    }
  ]
}
```

| Status | Meaning |
|---|---|
| `200` | Returns list (empty array if none) |
| `401` | Unauthorized |

---

## API V1 — Topics

**Base Path:** `/api/v1/user`  
**All routes require authentication**

---

### `POST /api/v1/user/topics`

**Purpose:** Creates a new content topic for AI-generated LinkedIn post automation.

**How it works:**
1. Validates the request body using Zod schema
2. Sets the `expiry_till` date as `now + expiry_till days`
3. Inserts the topic into the DB associated with the current user

**Auth Required:** Yes  
**Request Body:**

```json
{
  "topic_name": "AI in Healthcare",
  "expiry_till": 30
}
```

| Field | Type | Required | Validation |
|---|---|---|---|
| `topic_name` | string | Yes | Min 1 character |
| `expiry_till` | number | Yes | Integer, 1–365 (days from now) |

**Returns:**
```json
{
  "success": true,
  "msg": "Topic AI in Healthcare created successfully"
}
```

| Status | Meaning |
|---|---|
| `201` | Topic created |
| `400` | Validation failed |
| `401` | Unauthorized |
| `500` | DB insert failed |

---

### `GET /api/v1/user/topics`

**Purpose:** Returns all topics belonging to the authenticated user.

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
[
  {
    "id": "uuid",
    "topic_name": "AI in Healthcare",
    "expiry_till": "2024-02-01T00:00:00.000Z",
    "user_id": "uuid",
    "post_count": 5,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
]
```

> Returns an empty array `[]` if no topics exist.

| Status | Meaning |
|---|---|
| `200` | List of topics (or empty array) |
| `401` | Unauthorized |

---

### `DELETE /api/v1/user/topics/:id`

**Purpose:** Deletes a topic by ID (only if it belongs to the current user).

**Auth Required:** Yes  
**Path Params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `id` | string (UUID) | Yes | The topic ID to delete |

**Request Body:** None  
**Returns:**
```json
{ "success": true, "msg": "Topic deleted" }
```

| Status | Meaning |
|---|---|
| `200` | Topic deleted |
| `400` | Missing `id` |
| `401` | Unauthorized |

---

## API V1 — Keys (AI API Keys)

**Base Path:** `/api/v1/user`  
**All routes require authentication**

---

### `POST /api/v1/user/keys/models`

Authenticated, on-demand discovery. Pass a provider and optionally a new API key in the JSON body. Omitting the key uses only the current user's stored key for the same provider. No generation, persistence or cross-user cache is involved.

```json
{ "aiProvider": "openai" }
```

Example response with an illustrative model ID

```json
{ "success": true, "data": { "aiProvider": "openai", "models": ["gpt-4o-mini"] } }
```

An empty list permits entering a custom ID. The provider must support metadata lookup for that ID. Results are filtered for known incompatible models. Listing alone does not establish chat support or generation quota.

### `POST /api/v1/user/keys`

Authenticated save or update. The API validates model metadata without a paid generation call and encrypts replacement credentials.

```json
{ "aiProvider": "openai", "aiApiKey": "<new-key>", "modelName": "gpt-4o-mini" }
```

Change only the model using the saved key

```json
{ "aiProvider": "openai", "modelName": "gpt-4o-mini" }
```

| Field | Requirement |
|---|---|
| `aiProvider` | Required. One of `openai`, `gemini`, `claude`, `groq` |
| `aiApiKey` | Required on first save or when changing provider |
| `modelName` | Optional. Retains the same provider's selection or uses its historical default when unset |

```json
{ "success": true, "msg": "Keys saved securely", "modelName": "gpt-4o-mini" }
```

Both endpoints return `400` for invalid input, `401` for authentication failure, `403` for provider permissions, `422` for rejected credentials or an unavailable model, `429` for rate limits and `503` for temporary provider errors. A concurrent key change can return `409`. Errors include a safe `msg`. Generation paths report provider errors without switching models.

---

### `GET /api/v1/user/keys`

**Purpose:** Returns the user's saved AI API key info (masked — never returns the real key).

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "data": {
    "aiApiKey": "AIza****...****abc",
    "aiProvider": "gemini",
    "modelName": "gemini-2.0-flash-lite",
    "hasKeys": true
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Key info returned (masked) |
| `401` | Unauthorized |
| `404` | No key found for this user |

---

## API V1 — Posts

**Base Path:** `/api/v1/user`  
**All routes require authentication**

---

### `GET /api/v1/user/posts`

**Purpose:** Returns a paginated list of all posts (generated + manual) for the authenticated user.

**How it works:**
1. Reads optional `?page` query param (defaults to page 1, 10 posts per page)
2. Joins `posts` with `topics` to include `topic_name`
3. Returns posts ordered by newest first
4. Returns pagination info (`page`, `totalPages`)

**Auth Required:** Yes  
**Query Params:**

| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| `page` | number | No | `1` | Page number (10 posts per page) |

**Returns:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "content": "Post content here...",
      "status": "posted",
      "posted_at": "2024-01-01T10:00:00.000Z",
      "created_at": "2024-01-01T09:00:00.000Z",
      "topic_id": "uuid",
      "topic_name": "AI in Healthcare"
    }
  ],
  "page": 1,
  "totalPages": 3
}
```

**Post status values:** `"pending"` | `"posted"` | `"failed"`

| Status | Meaning |
|---|---|
| `200` | Posts returned |
| `401` | Unauthorized |

---

### `GET /api/v1/user/posts/:id`

**Purpose:** Fetches a single post by ID (must belong to the current user).

**Auth Required:** Yes  
**Path Params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `id` | string (UUID) | Yes | Post ID |

**Returns:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "topic_id": "uuid",
    "content": "Full post content...",
    "status": "pending",
    "posted_at": null,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Post returned |
| `401` | Unauthorized |
| `404` | Post not found |

---

### `POST /api/v1/user/posts/:id/publish`

**Purpose:** Publishes a pending/failed post directly to LinkedIn immediately.

**How it works:**
1. Retrieves the post from DB (must belong to the user)
2. Checks the post isn't already `"posted"`
3. Calls `publishToLinkedIn(userId, content)` — fetches the user's LinkedIn token, calls the LinkedIn API
4. Updates post status to `"posted"`, sets `posted_at` timestamp
5. Increments the `post_count` on the related topic
6. Sends a "post success" email notification
7. Returns success

**Auth Required:** Yes  
**Path Params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `id` | string (UUID) | Yes | Post ID to publish |

**Request Body:** None  
**Returns:**
```json
{ "success": true, "msg": "Post published successfully" }
```

| Status | Meaning |
|---|---|
| `200` | Published to LinkedIn |
| `400` | Post already published / LinkedIn token expired |
| `401` | Unauthorized |
| `404` | Post not found |
| `500` | LinkedIn API failure |

---

### `DELETE /api/v1/user/posts/:id`

**Purpose:** Permanently deletes a post (must belong to the user).

**Auth Required:** Yes  
**Path Params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `id` | string (UUID) | Yes | Post ID |

**Request Body:** None  
**Returns:**
```json
{ "success": true, "msg": "Post deleted" }
```

| Status | Meaning |
|---|---|
| `200` | Deleted |
| `401` | Unauthorized |
| `404` | Post not found |

---

### `POST /api/v1/user/posts/generate`

**Purpose:** Generates LinkedIn post content using AI (preview only — does NOT publish or save).

**How it works:**
1. Validates `topicId` — must belong to the user
2. Fetches the user's saved AI API key from DB
3. Decrypts the API key
4. Calls the appropriate AI provider service (`gemini`, `openai`, `claude`, or `groq`)
5. Returns the generated content array

**Auth Required:** Yes  
**Request Body:**

```json
{
  "topicId": "uuid"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `topicId` | string (UUID) | Yes | Topic to generate content for |

**Returns:**
```json
{
  "success": false,
  "content": ["Generated post line 1...", "Generated post line 2..."],
  "msg": "Content generated"
}
```

> Note: `success: false` is a known bug in current code — content is returned correctly regardless.

| Status | Meaning |
|---|---|
| `200` | Content generated |
| `401` | Unauthorized |
| `404` | Topic not found / No API keys found |

---

### `POST /api/v1/user/posts`

**Purpose:** Saves a manually written (or AI-previewed) post as a **draft** (`status: "pending"`).

**How it works:**
1. Accepts `content` and `topicId` from body
2. Inserts a new post record with `status = "pending"` — NOT published yet
3. Returns the saved post data with generated ID

**Auth Required:** Yes  
**Request Body:**

```json
{
  "content": "Your LinkedIn post content here...",
  "topicId": "uuid"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `content` | string | Yes | Post content text |
| `topicId` | string (UUID) | Yes | Topic ID to associate with |

**Returns:**
```json
{
  "success": false,
  "msg": "Post saved as draft",
  "data": {
    "id": "uuid",
    "content": "Your LinkedIn post content here...",
    "status": "pending",
    "topicId": "uuid",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "postedAt": null
  }
}
```

> Note: `success: false` is a known bug — post IS saved correctly.

| Status | Meaning |
|---|---|
| `201` | Post saved as draft |
| `401` | Unauthorized |

---

## API V1 — Scheduler (Automation)

**Base Path:** `/api/v1/automation`  
**All routes require authentication**

---

### `POST /api/v1/automation/topics/:id/schedule`

**Purpose:** Sets or updates an automated posting schedule for a specific topic.

**How it works:**
1. Validates the `schedule_option` and `hour`/`minute` values
2. Converts the schedule to a cron expression (e.g., `"daily"` at `09:00` → `"0 9 * * *"`)
3. Calculates the `next_run_time` for the schedule
4. Upserts the record in the `scheduler` table (creates or updates if already exists for the topic)
5. The background scheduler (cron job running in `schedular.service.ts`) picks this up automatically and runs AI content generation + LinkedIn publish on schedule

**Auth Required:** Yes  
**Path Params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `id` | string (UUID) | Yes | Topic ID to schedule |

**Request Body:**

```json
{
  "schedule_option": "daily",
  "hour": 9,
  "minute": 30
}
```

| Field | Type | Required | Values |
|---|---|---|---|
| `schedule_option` | string | Yes | `"daily"`, `"every_2_days"`, `"weekly"`, `"weekdays"` |
| `hour` | number | Yes | `0–23` |
| `minute` | number | Yes | `0–59` |

**Returns:**
```json
{
  "success": true,
  "msg": "Schedule set",
  "data": {
    "schedule": "Every day",
    "time": "9:30",
    "next_run": "2024-01-02T09:30:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Schedule created/updated |
| `400` | Invalid `schedule_option` or invalid time |
| `401` | Unauthorized |
| `500` | Internal error |

---

### `DELETE /api/v1/automation/topics/:id/schedule`

**Purpose:** Deactivates (pauses) the schedule for a topic. Sets `is_active = false` — does NOT delete the record.

**Auth Required:** Yes  
**Path Params:**

| Param | Type | Required | Description |
|---|---|---|---|
| `id` | string (UUID) | Yes | Topic ID whose schedule should be removed |

**Request Body:** None  
**Returns:**
```json
{ "success": true, "msg": "Schedule removed" }
```

| Status | Meaning |
|---|---|
| `200` | Schedule deactivated |
| `401` | Unauthorized |

---

## API V2 — Auth

**Base Path:** `/api/v2/auth`

> V2 introduces **email + password login**, **forgot/reset password**, and **Google OAuth with 2FA awareness**.

---

### `GET /api/v2/auth/google`

**Purpose:** Initiates Google OAuth 2.0 login — identical to V1 initiation but callback handles 2FA redirect.

**Auth Required:** No  
**Returns:** `302 Redirect` to Google OAuth consent page

---

### `GET /api/v2/auth/google/callback`

**Purpose:** Google OAuth callback with the same 2FA challenge as V1.

**How it works:**
- After verifying the Google user, if `user.twoFactorEnabled === true`:
  - Saves `twoFactorUserId` to session
  - Redirects to `/auth/2fa/verify` instead of `/dashboard`

**Auth Required:** No  
**Returns:**
- `302 Redirect` to `/auth/2fa/verify` if 2FA is enabled
- `302 Redirect` to `/auth/active-session` if duplicate session
- `302 Redirect` to `/dashboard` on success

---

### `POST /api/v2/auth/login`

**Purpose:** Email + password login. Rate limited.

**How it works:**
1. Validates `email` and `password` from request body
2. Looks up user by email — returns generic error if not found (avoids user enumeration)
3. Verifies password hash using argon2
4. If `twoFactorEnabled = true`: saves `twoFactorUserId` to session, returns 2FA redirect info
5. If another active session exists: returns active-session redirect info
6. Otherwise: creates session, sets cookies, returns user data

**Auth Required:** No  
**Rate Limit:** `loginRateLimit` applies  
**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "MySecurePassword123"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | Yes | User's registered email |
| `password` | string | Yes | Account password |

**Returns (success — no 2FA, no duplicate session):**
```json
{
  "success": true,
  "msg": "Login successfully",
  "data": {
    "name": "John Doe",
    "email": "john@example.com",
    "twoFactorEnabled": false,
    "hasPassword": true
  }
}
```

**Returns (2FA required):**
```json
{
  "success": false,
  "msg": "Two Factor authentication enabled",
  "is2Fa": true,
  "frontendRedirectUrl": "/auth/2fa/verify",
  "backendRedirectUrl": "/api/v2/auth/2fa/login/verify"
}
```

**Returns (active session exists):**
```json
{
  "success": false,
  "msg": "Active session exists",
  "isActiveSession": true,
  "frontendRedirectUrl": "/auth/active-session"
}
```

| Status | Meaning |
|---|---|
| `200` | Login success or redirect info returned |
| `400` | Invalid credentials / No password set for this account |

---

### `POST /api/v2/auth/forgot-password`

**Purpose:** Initiates password reset — sends an OTP to the user's email.

**How it works:**
1. Looks up the user by email
2. If user not found: still returns `200` (prevents email enumeration)
3. Generates an 8-digit OTP
4. Stores OTP in Redis with a 10-minute TTL (`password:reset:{userId}`)
5. Saves `pendingUserId` to session for next step
6. Queues a "password_reset_otp" email job

**Auth Required:** No  
**Rate Limit:** `otpRateLimit` applies  
**Request Body:**

```json
{ "email": "john@example.com" }
```

**Returns:**
```json
{
  "success": true,
  "msg": "Password reset otp sent to email"
}
```

| Status | Meaning |
|---|---|
| `200` | OTP sent (or silently no-ops if email not found) |
| `400` | Missing email |

---

### `POST /api/v2/auth/reset-password`

**Purpose:** Resets the user's password using the OTP received via email.

**How it works:**
1. Reads `pendingUserId` from session (set during forgot-password step)
2. Fetches the stored OTP from Redis
3. Validates the OTP matches
4. Hashes the new password with argon2
5. Updates the user's `hashPassword` in DB
6. Sends a "password_reset_alert" email (with IP, device, timestamp)
7. Cleans up: deletes OTP from Redis, clears `pendingUserId` from session

**Auth Required:** No (uses session state)  
**Rate Limit:** `authRateLimit` applies  
**Request Body:**

```json
{
  "otp": "12345678",
  "password": "MyNewPassword123"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `otp` | string | Yes | 8-digit OTP from email |
| `password` | string | Yes | New password to set |

**Returns:**
```json
{ "success": true, "msg": "Password reset successfully" }
```

| Status | Meaning |
|---|---|
| `200` | Password reset |
| `400` | Missing fields / Wrong OTP |
| `403` | Session expired (`pendingUserId` missing) |
| `404` | User not found |
| `410` | OTP expired (no longer in Redis) |

---

## API V2 — Two-Factor Authentication (2FA)

**Base Path:** `/api/v2/auth/2fa`

---

### `POST /api/v2/auth/2fa/setup`

**Purpose:** Initiates 2FA setup — generates a TOTP secret and returns a QR code for authenticator apps.

**How it works:**
1. Checks 2FA is not already enabled for this user
2. Generates a new TOTP secret
3. Creates a QR code URL (base64 image) for scanning with Google Authenticator, Authy, etc.
4. Temporarily stores the secret in `session.twoFactorSecret` (for the verify step)
5. Returns both the raw secret and the QR code

**Auth Required:** Yes  
**Rate Limit:** `generalAuthRateLimit`  
**Request Body:** None  
**Returns:**
```json
{
  "success": true,
  "qrCodeUrl": "data:image/png;base64,...",
  "secret": "JBSWY3DPEHPK3PXP"
}
```

| Status | Meaning |
|---|---|
| `200` | QR code and secret returned |
| `400` | 2FA already enabled |
| `401` | Unauthorized |

---

### `POST /api/v2/auth/2fa/setup/verify`

**Purpose:** Verifies the TOTP code from the authenticator app and **permanently activates** 2FA.

**How it works:**
1. Reads the TOTP secret from `session.twoFactorSecret`
2. Validates the 6-digit `token` against the secret using time-based algorithm
3. On success, in a DB transaction:
   - Sets `twoFactorEnabled = true` and persists `twoFactorSecret` on the user record
   - Generates 10 one-time backup codes (SHA-256 hashed before storage)
4. Sends a "2fa_enabled_alert" email notification
5. Returns the 10 plain-text backup codes — **shown only once**

**Auth Required:** Yes  
**Rate Limit:** `otpRateLimit`  
**Request Body:**

```json
{ "token": "123456" }
```

| Field | Type | Required | Description |
|---|---|---|---|
| `token` | string | Yes | 6-digit TOTP code from authenticator app |

**Returns:**
```json
{
  "success": true,
  "msg": "Two Factor Enabled Successfully",
  "backup_codes": [
    "A1B2C3D4", "E5F6G7H8", "I9J0K1L2",
    "M3N4O5P6", "Q7R8S9T0", "U1V2W3X4",
    "Y5Z6A7B8", "C9D0E1F2", "G3H4I5J6",
    "K7L8M9N0"
  ]
}
```

> Backup codes are shown **only once** and must be saved securely by the user.

| Status | Meaning |
|---|---|
| `200` | 2FA enabled, backup codes returned |
| `400` | Missing token/secret / Wrong TOTP code |
| `401` | Unauthorized |

---

### `POST /api/v2/auth/2fa/login/verify`

**Purpose:** Verifies a 2FA token during the login flow (after password auth succeeds but 2FA is required).

**How it works:**
1. Reads `twoFactorUserId` from session (set during login step)
2. Supports two verification types:
   - `"totp"` — validates 6-digit code against the user's stored TOTP secret
   - `"backup"` — SHA-256 hashes the provided code, checks it against DB backup codes, deletes it after use (one-time)
3. If valid: creates the full session, sets `access_token` + `sid` cookies
4. If another session is active: returns `hasActiveSession: true` without logging in

**Auth Required:** No (uses session `twoFactorUserId`)
**Rate Limit:** `loginRateLimit`  
**Request Body:**

```json
{
  "token": "123456",
  "type": "totp"
}
```

| Field | Type | Required | Values | Description |
|---|---|---|---|---|
| `token` | string | Yes | Any | TOTP code or backup code |
| `type` | string | Yes | `"totp"`, `"backup"` | Which verification method to use |

**Returns (success):**
```json
{ "success": true, "message": "2FA verified" }
```

**Returns (active session conflict):**
```json
{
  "success": false,
  "hasActiveSession": true,
  "msg": "Active session exists"
}
```

| Status | Meaning |
|---|---|
| `200` | 2FA verified (or active session conflict) |
| `400` | Missing data / Wrong TOTP / Backup code used or invalid / Invalid type |

---

### `POST /api/v2/auth/2fa/disable/request-otp`

**Purpose:** Sends an OTP email so the user can disable 2FA via email verification.

**How it works:**
1. Generates an 8-digit OTP
2. Stores it in Redis with 10-minute TTL (`2fa:pending:{userId}`)
3. Queues a "2fa_disabled_otp" email

**Auth Required:** Yes  
**Rate Limit:** `otpRateLimit`  
**Request Body:** None  
**Returns:**
```json
{ "success": true, "msg": "2FA disabled otp sended succssfully" }
```

| Status | Meaning |
|---|---|
| `200` | OTP sent |
| `401` | Unauthorized |

---

### `POST /api/v2/auth/2fa/disable`

**Purpose:** Disables 2FA for the account after identity verification.

**How it works:**
1. Supports two verification types:
   - `"otp"` — validates the OTP from Redis (sent via request-otp endpoint above)
   - `"password"` — verifies the user's account password using argon2
2. On success, in a DB transaction:
   - Sets `twoFactorEnabled = false`, clears `twoFactorSecret` to `null`
   - Deletes all stored backup codes for this user

**Auth Required:** Yes  
**Rate Limit:** `generalAuthRateLimit`  
**Request Body:**

```json
{
  "verifyType": "otp",
  "token": "12345678"
}
```

| Field | Type | Required | Values | Description |
|---|---|---|---|---|
| `verifyType` | string | Yes | `"otp"`, `"password"` | How to verify identity |
| `token` | string | Yes | Any | OTP from email OR account password |

**Returns:**
```json
{ "success": true, "msg": "Two Factor authentication disable successfully" }
```

| Status | Meaning |
|---|---|
| `200` | 2FA disabled |
| `400` | Missing fields / Wrong OTP or password / OTP expired / Invalid type |
| `401` | Unauthorized |

---

## API V2 — User

**Base Path:** `/api/v2/user`  
**All routes require authentication**

> V2 user routes add **password management** for users who created accounts via OAuth and want to add or change a password.

---

### `GET /api/v2/user/me`

**Purpose:** Returns the authenticated user's full profile with Redis caching.

**How it works:**
1. Checks Redis cache (`user:me:{userId}`) — returns cached result if available (TTL: 5 minutes)
2. If no cache: fetches user from DB including `twoFactorEnabled` and `hasPassword` status
3. Checks LinkedIn token validity and API key existence
4. Caches the full response in Redis for 5 minutes

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://...",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "twoFactorEnabled": true,
    "hasPassword": false,
    "isLinkedInConnected": true,
    "hasApiKeys": true
  }
}
```

> **V2 vs V1:** V2 adds `twoFactorEnabled` and `hasPassword` fields, plus Redis caching for performance.

| Status | Meaning |
|---|---|
| `200` | User data returned |
| `401` | Unauthorized |

---

### `POST /api/v2/user/set-password/request-otp`

**Purpose:** Requests an OTP email to set a password on an OAuth account (no password yet).

**How it works:**
1. Generates an 8-digit OTP
2. Stores in Redis (`password:set:{userId}`, TTL: 10 minutes)
3. Queues a "password_set_otp" email job

**Auth Required:** Yes  
**Request Body:** None  
**Returns:**
```json
{
  "success": true,
  "msg": "Password set otp successfully sent to email .....!!"
}
```

| Status | Meaning |
|---|---|
| `200` | OTP sent |
| `401` | Unauthorized |

---

### `POST /api/v2/user/set-password`

**Purpose:** Sets a password for the first time on an OAuth-created account.

**How it works:**
1. Validates OTP from Redis (`password:set:{userId}`)
2. Hashes the new password with argon2
3. Updates `hashPassword` in the DB
4. Sends a "password_update_alert" email (IP, device, timestamp)
5. Deletes OTP from Redis — prevents replay attacks

**Auth Required:** Yes  
**Request Body:**

```json
{
  "otp": "12345678",
  "password": "MyNewPassword123"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `otp` | string | Yes | 8-digit OTP from email |
| `password` | string | Yes | Password to set |

**Returns:**
```json
{ "success": true, "msg": "Password set successfully" }
```

| Status | Meaning |
|---|---|
| `200` | Password set |
| `400` | Missing fields / Wrong OTP / OTP expired |
| `401` | Unauthorized |

---

### `PATCH /api/v2/user/update-password`

**Purpose:** Changes the password for an account that already has one set.

**How it works:**
1. Verifies the user has an existing `hashPassword` (returns error if they don't — should use `set-password` instead)
2. Validates `currentPassword` against stored hash using argon2
3. Ensures `newPassword` is different from `currentPassword`
4. Hashes and saves the new password
5. Sends a "password_update_alert" email notification (IP, device, time)

**Auth Required:** Yes  
**Request Body:**

```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword456"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `currentPassword` | string | Yes | Current account password |
| `newPassword` | string | Yes | New password (must differ from current) |

**Returns:**
```json
{ "success": true, "msg": "Password updated successfully" }
```

| Status | Meaning |
|---|---|
| `200` | Password updated |
| `400` | No password set / Wrong current password / Same as current |
| `401` | Unauthorized |

---

### `POST /api/v2/user/onboarding`

**Purpose:** Configures or updates the user's professional persona (role, focus, and posting goal). On first completion, it initializes default writing style, preferences, and generation schedule.

**How it works:**
1. Validates the request body using `onboardingValidator` (ensures valid role, focus, and goal are provided)
2. If a persona already exists: updates the record and sets `onboarding_complete = true`
3. If no persona exists, executes a DB transaction:
   - Inserts new `user_persona` record
   - Inserts default `writing_style` record (Professional, medium length, English, emojis disabled, hashtags enabled)
   - Inserts default `user_preferences` record (auto-publish disabled, email notifications enabled, 24h review window)
   - Inserts default `user_schedule` record (daily scheduler status)
4. Invalidates the user's profile cache in Redis (`user:me:{userId}`)

**Auth Required:** Yes  
**Request Body:**
```json
{
  "role": "Developer",
  "focus": "Backend development and systems architecture",
  "goal": "Build personal brand and share system design tips"
}
```

| Field | Type | Required | Values | Description |
|---|---|---|---|---|
| `role` | string | Yes | `"Student"`, `"Developer"`, `"Job Seeker"`, `"Intern"`, `"HR"`, `"Founder"`, `"Freelancer"`, `"Other"` | Professional career role |
| `focus` | string | Yes | Any | Domain focus area |
| `goal` | string | Yes | Any | Primary posting objectives |

**Returns:**
```json
{
  "success": true,
  "msg": "Onboarding profile is completed"
}
```

| Status | Meaning |
|---|---|
| `200` | Onboarding profile updated successfully |
| `201` | Onboarding profile completed for the first time |
| `400` | Validation failed (missing/invalid fields) |
| `401` | Unauthorized |

---

### `GET /api/v2/user/writing-style`

**Purpose:** Retrieves the user's custom AI writing style preferences with Redis caching.

**How it works:**
1. Checks Redis cache (`user:writing-style:{userId}`) — returns cache if found (TTL: 5 minutes)
2. If cache miss: queries DB for the user's `writing_style` record
3. Caches result in Redis and returns payload

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "result": {
    "id": "uuid",
    "user_id": "uuid",
    "tone": "Professional",
    "post_length": "medium",
    "post_language": "English",
    "emoji_enabled": false,
    "hashtag_enabled": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Writing style retrieved |
| `401` | Unauthorized |
| `404` | Writing style record not found |

---

### `PATCH /api/v2/user/writing-style`

**Purpose:** Updates the user's custom AI writing style configuration.

**How it works:**
1. Validates inputs against `writingStyleValidator`
2. Updates writing style preferences in the DB
3. Invalidates the Redis cache key (`user:writing-style:{userId}`)

**Auth Required:** Yes  
**Request Body:**
```json
{
  "tone": "Technical",
  "post_length": "short",
  "post_language": "English",
  "emoji_enabled": true,
  "hashtag_enabled": false
}
```

| Field | Type | Required | Values | Description |
|---|---|---|---|---|
| `tone` | string | No | `"Professional"`, `"Casual"`, `"Technical"`, `"Storytelling"`, `"Motivational"`, `"Other"` | Preferred AI voice tone |
| `post_length` | string | No | `"short"`, `"medium"`, `"long"` | Length tier: short (<80 words), medium (100-150 words), long (180-250 words) |
| `post_language` | string | No | `"English"`, `"Hinglish"` | Preferred writing language |
| `emoji_enabled` | boolean | No | `true`, `false` | Whether to sprinkle emojis in drafts |
| `hashtag_enabled` | boolean | No | `true`, `false` | Whether to append hashtags at the end |

**Returns:**
```json
{
  "success": true,
  "msg": "Writing style updated"
}
```

| Status | Meaning |
|---|---|
| `200` | Settings updated successfully |
| `400` | Validation errors |
| `401` | Unauthorized |

---

### `GET /api/v2/user/preferences`

**Purpose:** Retrieves general system automation preferences with Redis caching.

**How it works:**
1. Checks Redis cache (`user:preferences:{userId}`) — returns cache if found (TTL: 5 minutes)
2. If cache miss: queries DB for the user's `user_preferences` record
3. Caches result in Redis and returns payload

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "result": {
    "id": "uuid",
    "user_id": "uuid",
    "auto_publish_enabled": false,
    "email_notification_enabled": true,
    "review_windows_hours": 24,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Preferences retrieved |
| `401` | Unauthorized |

---

### `PATCH /api/v2/user/preferences`

**Purpose:** Updates general system automation preferences.

**How it works:**
1. Validates inputs against `userPreferencesValidator`
2. Updates preferences in the DB
3. Invalidates the Redis cache key (`user:preferences:{userId}`)

**Auth Required:** Yes  
**Request Body:**
```json
{
  "auto_publish_enabled": true,
  "email_notification_enabled": true,
  "review_windows_hours": 12
}
```

| Field | Type | Required | Values | Description |
|---|---|---|---|---|
| `auto_publish_enabled` | boolean | No | `true`, `false` | If true, drafts publish automatically when review window expires |
| `email_notification_enabled` | boolean | No | `true`, `false` | Toggle review email notifications |
| `review_windows_hours` | integer | No | `1` to `72` | Duration (in hours) a draft waits for manual review before publishing (if auto-publish is active) |

**Returns:**
```json
{
  "success": true,
  "msg": "User preferences updated"
}
```

| Status | Meaning |
|---|---|
| `200` | Preferences updated successfully |
| `400` | Validation errors |
| `401` | Unauthorized |

---

### `GET /api/v2/user/schedule`

**Purpose:** Retrieves the user's automated draft generation schedule configuration.

**How it works:**
1. Queries DB for the user's `user_schedule` record
2. If none exists, inserts a default inactive schedule and returns it

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "result": {
    "id": "uuid",
    "user_id": "uuid",
    "frequency": "daily",
    "hour": 18,
    "minute": 0,
    "timezone": "Asia/Kolkata",
    "is_active": false,
    "last_run_at": "2026-07-11T12:00:00.000Z",
    "next_run_at": "2026-07-12T18:00:00.000Z",
    "created_at": "2026-07-10T00:00:00.000Z",
    "updated_at": "2026-07-11T12:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Schedule retrieved |
| `401` | Unauthorized |

---

### `PATCH /api/v2/user/schedule`

**Purpose:** Updates the user's automated draft generation schedule configuration and calculates the next run time.

**How it works:**
1. Validates inputs against `scheduleValidator`
2. If the scheduler is deactivated (`is_active = false`), resets `next_run_at` to `null`
3. If schedule parameters change or scheduler is activated: calculates the exact UTC date/time for `next_run_at` based on frequency, time, and timezone parameters
4. Saves settings to DB

**Auth Required:** Yes  
**Request Body:**
```json
{
  "frequency": "daily",
  "hour": 9,
  "minute": 30,
  "timezone": "Asia/Kolkata",
  "is_active": true
}
```

| Field | Type | Required | Values | Description |
|---|---|---|---|---|
| `frequency` | string | No | `"daily"`, `"every_2_days"`, `"weekly"` | Generation cadence |
| `hour` | integer | No | `0` to `23` | Hour of the day (24h format) |
| `minute` | integer | No | `0` to `59` | Minute of the hour |
| `timezone` | string | No | Standard timezone (e.g. `"Asia/Kolkata"`, `"UTC"`) | User's local timezone context |
| `is_active` | boolean | No | `true`, `false` | Toggle automated content scheduler |

**Returns:**
```json
{
  "success": true,
  "msg": "User schedule is updated"
}
```

| Status | Meaning |
|---|---|
| `200` | Schedule updated successfully |
| `400` | Validation errors |
| `401` | Unauthorized |

---

## API V2 — Posts & Draft Review

**Base Path:** `/api/v2/posts`

---

### `POST /api/v2/posts/generate`

**Purpose:** Generates a new post draft preview using the configured AI engine, aligned with the user's persona and writing style.

**How it works:**
1. Confirms the user has saved API keys
2. Fetches `user_persona` and `writing_style` configurations
3. Queries the configured AI model (Gemini, Claude, OpenAI, or Groq) to generate a high-quality post
4. Returns the raw generated draft content (does not save to DB immediately)

**Auth Required:** Yes  
**Request Params / Body:** None  
**Returns:**
```json
{
  "success": true,
  "content": "🚀 Excited to share my latest system architecture findings...\n\n#systemdesign #backend"
}
```

| Status | Meaning |
|---|---|
| `201` | Draft generated successfully |
| `401` | Unauthorized |
| `500` | Generation failed (API keys missing or external API error) |

---

### `POST /api/v2/posts`

**Purpose:** Saves a manually written post as a draft.

**How it works:**
1. Validates that `content` is provided in request body
2. Inserts new record into `posts_v2` table with status `"draft"`

**Auth Required:** Yes  
**Request Body:**
```json
{
  "content": "This is a manually created post draft ready for scheduling."
}
```

**Returns:**
```json
{
  "success": true,
  "result": {
    "id": "uuid",
    "user_id": "uuid",
    "generated_content": "This is a manually created post draft ready for scheduling.",
    "status": "draft",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `201` | Draft created |
| `400` | Content is missing |
| `401` | Unauthorized |

---

### `GET /api/v2/posts`

**Purpose:** Retrieves a paginated list of the user's active posts (drafts, published, failed), sorted by creation date descending.

**How it works:**
1. Checks for `page` query parameter (defaults to 1, limit is 10 posts per page)
2. Queries DB for user's posts where `deleted_at` is null, sorted by `created_at` DESC

**Auth Required:** Yes  
**Query Params:**
- `page` (integer, optional) — Pagination offset page

**Returns:**
```json
{
  "success": true,
  "result": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "generated_content": "Draft content...",
      "edited_content": "User modified content...",
      "published_content": null,
      "status": "draft",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

| Status | Meaning |
|---|---|
| `200` | Posts list retrieved |
| `401` | Unauthorized |

---

### `GET /api/v2/posts/:postId`

**Purpose:** Retrieves details for a specific post by its ID.

**How it works:**
1. Queries DB for post by `postId` and `user_id` where `deleted_at` is null
2. Returns details on success, returns 404 if not found or deleted

**Auth Required:** Yes  
**Request Params:**
- `postId` (string, required) — UUID of the post

**Returns:**
```json
{
  "success": true,
  "result": {
    "id": "uuid",
    "user_id": "uuid",
    "generated_content": "Original content",
    "edited_content": "Edited content",
    "published_content": null,
    "status": "draft",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Post retrieved |
| `400` | Post ID missing |
| `401` | Unauthorized |
| `404` | Post not found |

---

### `POST /api/v2/posts/:postId/publish`

**Purpose:** Publishes a specific draft post directly to LinkedIn immediately.

**How it works:**
1. Retrieves post details; validates status is not already `"published"`
2. Uses the user's stored LinkedIn token to publish post content via the LinkedIn API
3. On successful LinkedIn response:
   - Updates post status to `"published"`, stores LinkedIn URN, saves publish time
   - Adds a background job to `insightsQueue` to gather AI brand metrics
   - Dispatches a BullMQ job `post_success_v2` to send a success email notification
4. On failure:
   - Sets post status to `"failed"`
   - Dispatches a BullMQ job `post_failed_v2` to send a failure notification email
   - Returns 500 error response

**Auth Required:** Yes  
**Request Params:**
- `postId` (string, required) — UUID of the post

**Returns:**
```json
{
  "success": true,
  "msg": "Post published on linkedin"
}
```

| Status | Meaning |
|---|---|
| `201` | Post published successfully |
| `400` | Post already published / Post not found |
| `401` | Unauthorized |
| `500` | Publishing failed (LinkedIn API reject) |

---

### `DELETE /api/v2/posts/:postId`

Requires an authenticated owner and a valid post UUID. Drafts are soft-deleted locally, scheduled work becomes ineligible and unused review links are cancelled. Published posts require a stored share or UGC URN and valid LinkedIn credentials. The service soft-deletes only after LinkedIn confirms deletion with 204. LinkedIn also uses 204 for an already-deleted UGC post.

```json
{ "success": true, "msg": "Post is deleted" }
```

| Status | Meaning |
|---|---|
| 200 | Soft deletion confirmed |
| 400 / 401 | Invalid UUID or missing application authentication |
| 403 / 404 | LinkedIn denied access or no active local post belongs to this user |
| 409 | Missing or invalid URN, reconnect required or remote absence unconfirmed (including LinkedIn 404) |
| 429 | Provider rate limit |
| 502 / 503 | Provider rejection, unsupported API version or network failure |

---

### `GET /api/v2/posts/review/:token`

**Purpose:** Fetches draft details for review via a public expiring token link. Used in review email dispatch.

**How it works:**
1. Validates the provided review token string (checks TTL, verifies it hasn't been used)
2. Retrieves the associated draft post details from the DB
3. Does **not** require any session cookie or header tokens (anonymous but secured by token signature)

**Auth Required:** No (Token verification only)  
**Request Params:**
- `token` (string, required) — Secure review token from email link

**Returns:**
```json
{
  "success": true,
  "result": {
    "id": "uuid",
    "user_id": "uuid",
    "generated_content": "AI generated draft",
    "edited_content": null,
    "status": "draft",
    "created_at": "2026-07-14T10:00:00.000Z"
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Draft retrieved |
| `401` | Token expired, invalid, or already used |

---

### `PATCH /api/v2/posts/review/:token`

**Purpose:** Updates the draft's edited content via the secure public review link.

**How it works:**
1. Validates the review token against expiration and reuse
2. Updates `edited_content` on the draft post in the DB
3. Sets `updated_at` timestamp

**Auth Required:** No (Token verification only)  
**Request Params:**
- `token` (string, required) — Secure review token
**Request Body:**
```json
{
  "edited_content": "This is my reviewed and customized version of the post."
}
```

**Returns:**
```json
{
  "success": true,
  "msg": "Content is edited",
  "result": {
    "id": "uuid",
    "edited_content": "This is my reviewed and customized version of the post."
  }
}
```

| Status | Meaning |
|---|---|
| `200` | Draft updated successfully |
| `400` | Missing edited_content |
| `401` | Token expired, invalid, or already used |

---

### `POST /api/v2/posts/review/:token/publish`

**Purpose:** Directly publishes the draft post to LinkedIn via the secure public review link and invalidates the token.

**How it works:**
1. Validates the review token
2. Retrieves draft post content (prefers `edited_content` over `generated_content`)
3. Publishes to LinkedIn using user's credentials
4. Updates post status to `"published"` and marks review token as `used = true` in DB

**Auth Required:** No (Token verification only)  
**Request Params:**
- `token` (string, required) — Secure review token

**Returns:**
```json
{
  "success": true,
  "msg": "Content is successfully published on linkedin",
  "post_url": "urn:li:share:123456789"
}
```

| Status | Meaning |
|---|---|
| `201` | Post published successfully |
| `401` | Token expired, invalid, or already used |
| `500` | LinkedIn API publishing error |

---

## Common Error Responses

All endpoints follow a consistent error shape:

```json
{
  "success": false,
  "msg": "Human-readable error message"
}
```

| HTTP Status | Meaning |
|---|---|
| `400` | Bad Request — invalid or missing input |
| `401` | Unauthorized — missing/invalid token or session |
| `403` | Forbidden — action not allowed (CSRF mismatch, no pending session) |
| `404` | Not Found — resource doesn't exist or doesn't belong to user |
| `410` | Gone — OTP expired (TTL in Redis elapsed) |
| `500` | Internal Server Error — unexpected server-side failure |

---

## Rate Limiting

Four rate limiter tiers protect sensitive authentication routes:

| Limiter | Applied To | Purpose |
|---|---|---|
| `loginRateLimit` | `POST /api/v2/auth/login`, `POST /api/v2/auth/2fa/login/verify` | Prevent brute-force login attacks |
| `otpRateLimit` | `POST /api/v2/auth/forgot-password`, `POST /api/v2/auth/2fa/setup/verify`, `POST /api/v2/auth/2fa/disable/request-otp` | Prevent OTP spamming/abuse |
| `authRateLimit` | `POST /api/v2/auth/reset-password` | General auth action throttle |
| `generalAuthRateLimit` | `POST /api/v2/auth/2fa/setup`, `POST /api/v2/auth/2fa/disable` | Prevent 2FA toggle spam |

---

## Endpoint Summary Tables

### V1 Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/auth/google` | No | Initiate Google login |
| `GET` | `/api/v1/auth/google/callback` | No | Google OAuth callback |
| `GET` | `/api/v1/auth/linkedin` | No | Initiate LinkedIn login |
| `GET` | `/api/v1/auth/linkedin/callback` | No | LinkedIn OAuth callback |
| `GET` | `/api/v1/auth/linkedin/connect` | Yes | Link LinkedIn to existing account |
| `GET` | `/api/v1/auth/linkedin/connect/callback` | No | LinkedIn connect callback |
| `GET` | `/api/v1/auth/logout` | No | Logout user |
| `GET` | `/api/v1/auth/active-session` | No | Get active session info |
| `POST` | `/api/v1/auth/terminate-other` | No | Terminate other session and login |
| `POST` | `/api/v1/auth/refresh` | No | Rotate access token |
| `GET` | `/api/v1/user/me` | Yes | Get current user profile |
| `PATCH` | `/api/v1/user/me` | Yes | Update user profile |
| `GET` | `/api/v1/user/schedule` | Yes | Get all automation schedules |
| `POST` | `/api/v1/user/topics` | Yes | Create a topic |
| `GET` | `/api/v1/user/topics` | Yes | Get all topics |
| `DELETE` | `/api/v1/user/topics/:id` | Yes | Delete a topic |
| `POST` | `/api/v1/user/keys/models` | Yes | List text model candidates |
| `POST` | `/api/v1/user/keys` | Yes | Save AI API key |
| `GET` | `/api/v1/user/keys` | Yes | Get saved AI key (masked) |
| `GET` | `/api/v1/user/posts` | Yes | Get all posts (paginated) |
| `GET` | `/api/v1/user/posts/:id` | Yes | Get a single post |
| `POST` | `/api/v1/user/posts/:id/publish` | Yes | Publish post to LinkedIn |
| `DELETE` | `/api/v1/user/posts/:id` | Yes | Delete a post |
| `POST` | `/api/v1/user/posts/generate` | Yes | Generate post via AI (preview) |
| `POST` | `/api/v1/user/posts` | Yes | Save post as draft |
| `POST` | `/api/v1/automation/topics/:id/schedule` | Yes | Set automation schedule |
| `DELETE` | `/api/v1/automation/topics/:id/schedule` | Yes | Remove/pause schedule |

### V2 Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v2/auth/google` | No | Initiate Google login (2FA-aware) |
| `GET` | `/api/v2/auth/google/callback` | No | Google callback (2FA-aware) |
| `POST` | `/api/v2/auth/login` | No | Email + password login |
| `POST` | `/api/v2/auth/forgot-password` | No | Request password reset OTP |
| `POST` | `/api/v2/auth/reset-password` | No | Reset password with OTP |
| `POST` | `/api/v2/auth/2fa/setup` | Yes | Start 2FA setup (get QR code + secret) |
| `POST` | `/api/v2/auth/2fa/setup/verify` | Yes | Verify TOTP and activate 2FA |
| `POST` | `/api/v2/auth/2fa/login/verify` | No | Verify 2FA during login flow |
| `POST` | `/api/v2/auth/2fa/disable/request-otp` | Yes | Request OTP to disable 2FA |
| `POST` | `/api/v2/auth/2fa/disable` | Yes | Disable 2FA (verify by OTP or password) |
| `GET` | `/api/v2/user/me` | Yes | Get profile (cached, includes 2FA info) |
| `POST` | `/api/v2/user/set-password/request-otp` | Yes | Request OTP to set first password |
| `POST` | `/api/v2/user/set-password` | Yes | Set password on OAuth account |
| `PATCH` | `/api/v2/user/update-password` | Yes | Change existing password |
| `POST` | `/api/v2/user/onboarding` | Yes | Update user professional persona |
| `GET` | `/api/v2/user/writing-style` | Yes | Get AI writing style preferences |
| `PATCH` | `/api/v2/user/writing-style` | Yes | Update AI writing style preferences |
| `GET` | `/api/v2/user/preferences` | Yes | Get general user preferences |
| `PATCH` | `/api/v2/user/preferences` | Yes | Update general user preferences |
| `GET` | `/api/v2/user/schedule` | Yes | Get automated draft generation schedule |
| `PATCH` | `/api/v2/user/schedule` | Yes | Update automated draft generation schedule |
| `POST` | `/api/v2/posts/generate` | Yes | Generate a draft post preview via AI |
| `POST` | `/api/v2/posts` | Yes | Save a manual post draft |
| `GET` | `/api/v2/posts` | Yes | Get paginated list of user posts |
| `GET` | `/api/v2/posts/:postId` | Yes | Get post details by ID |
| `POST` | `/api/v2/posts/:postId/publish` | Yes | Publish draft post immediately to LinkedIn |
| `DELETE` | `/api/v2/posts/:postId` | Yes | Soft-delete post (and LinkedIn live share) |
| `GET` | `/api/v2/posts/review/:token` | No | Get draft post details via secure token |
| `PATCH` | `/api/v2/posts/review/:token` | No | Edit draft content via secure token |
| `POST` | `/api/v2/posts/review/:token/publish` | No | Publish draft to LinkedIn via secure token |
