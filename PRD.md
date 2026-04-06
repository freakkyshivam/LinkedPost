# Product Requirements Document (PRD)

## Product Name

LinkedPost SaaS (LinkedIn Auto Content Poster)

---

## 1. Overview

### Goal

Build a full-stack multi-user platform (SaaS) that automates the generation and publishing of daily content on LinkedIn based on predefined topics and schedules. The system runs in the background using job queues and robust AI-powered generation pipelines.

### Target User

Content creators, developers, operators, and professionals looking to maintain a consistent presence on LinkedIn without daily manual intervention.

### Automation Level

Fully automated content generation and publishing based on individual recurring schedules.

---

## 2. Problem Statement

Maintaining an active presence on LinkedIn is vital for personal branding and reach, but doing it manually is time-consuming, inconsistent, and hard to track. This system solves the problem by fully automating topic selection, content generation, and scheduled LinkedIn deployment.

---

## 3. Objectives

### Primary Objectives

* Enable users to authenticate seamlessly and link their LinkedIn accounts.
* Provide a dashboard to monitor automated posts and track usage.
* Support configurable AI integration (OpenAI, Gemini, Anthropic) via user-provided API keys.
* Automate exact scheduling of topic publishing through robust background workers.

### Secondary Objectives

* Post history tracking and status overview.
* Maintain scalable architecture using a message queue system (BullMQ / Redis).
* Deliver a responsive, mobile-friendly interface for configuration on the go.

---

## 4. Features

### 4.1 Authentication & Onboarding
* User login and registration.
* LinkedIn OAuth integration for publishing access.

### 4.2 Dashboard & Analytics
* High-level statistical overview (total posts, active schedules).
* Recent activity logs showing recent publishing successes and errors.

### 4.3 AI Integration Configuration (API Keys)
* Securely input and store third-party LLM keys (OpenAI, Anthropic, Google Gemini) to power individual users' content generation engines.

### 4.4 Topic Management
* Define focus areas to constrain and guide AI context.
* View, edit, and delete topics.

### 4.5 Scheduler System
* Let users schedule multiple automated workflows per day/week by linking a Topic to a cron-based schedule.
* Toggle active generation sequences on or off.

### 4.6 Background Processing & Posting
* Reliable queueing system combining Node-Cron and BullMQ / Redis.
* Fail-safe execution of tasks and logging of successful post URLs or errors.

---

## 5. Functional Requirements (API Endpoints)

### FR-1: User Account
* **Endpoint**: GET/PATCH `/me`
* **Purpose**: Retrieve and update user profile info.

### FR-2: Topic Management
* **Endpoint**: POST/GET `/topics` and DELETE `/topics/:id`
* **Purpose**: Add, view, or remove content generation topics.

### FR-3: API Keys Setup
* **Endpoint**: POST/GET `/keys`
* **Purpose**: Save and retrieve AI provider configurations safely.

### FR-4: Scheduling Automation
* **Endpoint**: GET `/schedule`, POST `/topics/:id/schedule`, DELETE `/topics/:id/schedule`
* **Purpose**: Retrieve all schedules, set a new automated schedule for a topic, and remove schedules.

### FR-5: Posts & Publishing
* **Endpoint**: GET `/posts`, GET `/posts/:id`, POST `/posts/:id/publish`, DELETE `/posts/:id`
* **Purpose**: View generated post history, fetch specific posts, manually publish pending items, and delete posts.

---

## 6. System Architecture

Components:
* **Frontend**: React.js, Vite, Tailwind CSS, Zustand, React Router.
* **Backend**: Node.js, Express.js.
* **Database**: PostgreSQL via Drizzle ORM.
* **Queue / Workers**: BullMQ with ioRedis backing.
* **Scheduler**: node-cron.

Data Flow:
1. Client interactions manage configurations via REST APIs over secure JWT auth.
2. `node-cron` triggers daily/hourly cron logic in the backend.
3. Jobs are pushed into BullMQ workers.
4. Workers fetch user's AI Keys and Topic context.
5. Content is generated via OpenAI/Anthropic/Gemini APIs.
6. Post pushed to LinkedIn; status saved to DB.

---

## 7. Database Design

### Users Table (`users`)
* `id` (UUID, PK)
* `name`, `email`
* `google_id`, `linkedin_id`
* `avatar`, `created_at`, `updated_at`

### Topics Table (`topics`)
* `id` (UUID, PK)
* `topic_name`
* `user_id` (FK to users)
* `expiry_till`
* `post_count`
* `created_at`, `updated_at`

### Scheduler Table (`scheduler`)
* `id` (UUID, PK)
* `user_id` (FK to users)
* `topic_id` (FK to topics)
* `cron_time`, `is_active`
* `last_run_time`, `next_run_time`
* `schedule_option`, `hour`, `minute`
* `created_at`, `updated_at`

### Posts Table (`posts`)
* `id` (UUID, PK)
* `user_id` (FK to users)
* `topic_id` (FK to topics)
* `content`, `status` (pending/posted/failed)
* `posted_at`, `schedule_time`
* `created_at`, `updated_at`

### Keys Table (`api_keys`) & Tokens (`linkedin_tokens`)
* For securely storing user provider API keys and active OAuth tokens for publishing.

---

## 8. Success Criteria

* End-to-end multi-tenant data segregation.
* Background workers successfully generate AI content and publish without failure loops.
* Users can establish full-week automated sequences strictly from the dashboard.
