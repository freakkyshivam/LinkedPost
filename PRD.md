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

Maintaining an active presence on LinkedIn is vital for personal branding and reach, but doing it manually is:

* Time-consuming to brainstorm and draft daily.
* Inconsistent over weekends or busy days.
* Hard to track consistently without a centralized dashboard.

Our product mitigates these issues by fully automating the pipeline: Topic Selection -> Content Generation (via AI) -> Scheduled LinkedIn Deployment.

---

## 3. Objectives

### Primary Objectives

* Enable users to authenticate seamlessly and link their LinkedIn accounts.
* Provide a dashboard to monitor automated posts and track usage.
* Support configurable AI integration (OpenAI, Gemini, Anthropic) via user-provided API keys.
* Automate exact scheduling of topic publishing through robust background workers.

### Secondary Objectives

* Maintain scalable architecture using a message queue system (BullMQ / Redis).
* Keep a reliable historical record of posts and statuses.
* Deliver a responsive, mobile-friendly interface for configuration on the go.

---

## 4. Key Features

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

## 5. Technical Requirements & Stack

### Frontend (User Interface)
* **Framework**: React.js with Vite
* **Styling**: Tailwind CSS, class-variance-authority, clsx
* **State Management & Routing**: Zustand, React Router
* **Components**: Radix UI primitives, Lucide React icons
* **Validation**: React Hook Form with Zod

### Backend (API & Workers)
* **Runtime**: Node.js
* **Framework**: Express.js
* **Database Driver / ORM**: PostgreSQL via postgres.js & Drizzle ORM
* **Queue / Workers**: BullMQ with ioRedis backing
* **Scheduler**: node-cron
* **AI Tooling**: @anthropic-ai/sdk, @google/genai, openai SDKs
* **Auth**: jsonwebtoken

---

## 6. System Architecture

The overall architecture separates user-facing configurations from the heavy background lifting:

1. **Client interactions**: Front-end Vite app manages configurations via REST APIs.
2. **Server Handlers**: Express controls data access securely (JWT and Drizzle ORM).
3. **Task Queueing**:
   - `node-cron` sets the heartbeat.
   - Jobs are distributed into **BullMQ** (powered by Redis).
4. **Task Execution**:
   - Worker picks up the job.
   - Fetches the user's stored API Keys and desired Topic.
   - Pings chosen AI provider (OpenAI/Anthropic/Gemini) to generate context-aware LinkedIn content.
   - Publishes to LinkedIn using user's access token.
   - Saves final status/link to Postgres database.

---

## 7. Success Criteria

* Multi-tenant data segregation works dependably.
* Workers successfully clear daily generated content without failure loops or duplicate posts.
* Users can completely map out weeks of automated, AI-augmented content strictly through configurations in one sitting.
