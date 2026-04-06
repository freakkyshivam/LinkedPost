# LinkedPost SaaS 🚀

**LinkedPost SaaS** is a comprehensive, full-stack automated LinkedIn publishing platform. It intelligently leverages external AI generation (OpenAI, Anthropic, Gemini) alongside a scalable background queuing system to schedule and publish insights reliably—freeing you from daily manual effort.

---

## 🏗️ System Workflow

The core architecture, data flow, and background queuing system are represented below:

![System Flow](./System%20Flow.png)

---

## ✨ Features

### 🔐 Authentication & Security
- **OAuth Integration**: Secure Google & LinkedIn OAuth flows.
- **Session Management**: JWT rotation, active session enforcement, and remote device termination.
- **API Key Encryption**: AES-256-GCM encryption for all stored AI provider keys.
- **Masking**: Keys are masked upon retrieval for security.

### 🤖 AI Post Generation
- **Multiple Models Supported**: Connect effortlessly with OpenAI, Google Gemini, and Anthropic.
- **Contextual Generation**: Post content is dynamically generated based on user-defined "Topics" and constraints.
- **Automated Queuing**: Tasks managed safely via BullMQ and Redis.

### ⏰ Scheduling Engine
- **Cron Jobs**: `node-cron` combined with BullMQ handles exact publish times.
- **Dashboard Configurations**: Directly schedule posts on specific days and times.
- **State Management**: Track drafts, pending posts, failed publishes, and success states through an intuitive unified dashboard.

### 🎨 Modern Dashboard UI
- **Tech**: React 18, Vite, Tailwind CSS, Zustand.
- **Responsive**: Mobile-first design leveraging `class-variance-authority` and Radix UI primitives.
- **Live Tracking**: See topic expiration, API key status, and granular post-level schedules.

---

## 💻 Tech Stack

**Frontend**
- React, Vite, TS, Tailwind CSS, React Router, Radix UI, Zustand, React Hook Form (Zod)

**Backend**
- Node.js, Express, TS, PostgreSQL (postgres.js), Drizzle ORM

**Workers / Background Jobs**
- BullMQ, ioRedis, Node-Cron

**Testing**
- Vitest, Supertest

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL database
- Redis instance (for BullMQ)

### 2. Backend Setup
Navigate to the `/backend` directory:
```bash
cd backend
npm install
```

Copy the example environment variables and adjust dynamically:
```bash
cp .env.example .env
```
_Configure Database URLs, Redis, and Auth secrets._

Sync database schema using Drizzle:
```bash
npm run db:push
```

Start the local server:
```bash
npm run dev
```

### 3. Frontend Setup
Navigate to the `/frontend` directory:
```bash
cd frontend
npm install
```

Copy and verify the `.env`:
```bash
cp .env.example .env
```

Start Vite dev server:
```bash
npm run dev
```

---

## 🧪 Testing

The backend is fully verified using `vitest` and `supertest`, ensuring strong coverage across auth middlewares, crypto encryptions, validators, and endpoints. To run tests:
```bash
cd backend
npm run test
```

---

## 🗺️ Roadmap (Version 2)
- Image generation (DALL-E / Stability AI)
- Image upload to LinkedIn
- Post analytics (views, likes, comments)
- Support for multiple LinkedIn accounts per user
- AI post editing and preview modes before publishing
