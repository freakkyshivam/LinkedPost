# LinkedPost — AI LinkedIn Automation SaaS

A production-ready frontend for an AI-powered LinkedIn auto-posting platform.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** (build tool)
- **Tailwind CSS** (dark-mode-only design system)
- **React Hook Form** + **Zod** (form validation)
- **React Router DOM v6** (client-side routing)
- **Lucide React** (icons)
- **Zustand** (state management)

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Dialog.tsx
│   │   └── Spinner.tsx
│   └── ProtectedRoute.tsx
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── TopicsPage.tsx
│   ├── PostsPage.tsx
│   └── APIKeysPage.tsx
├── layouts/
│   ├── AuthLayout.tsx
│   └── DashboardLayout.tsx
├── context/
│   ├── AuthContext.tsx
│   └── ToastContext.tsx
├── services/
│   ├── api.ts            # Base API client
│   ├── authService.ts
│   ├── topicService.ts
│   ├── postService.ts
│   ├── keyService.ts
│   └── dashboardService.ts
├── types/
│   └── index.ts
└── lib/
    └── utils.ts
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your backend API URL and Scalekit credentials.

### 3. Start development server

```bash
npm run dev
```

## Authentication

Authentication is handled via Scalekit sessions. The `AuthContext` manages session state and the `ProtectedRoute` component guards authenticated routes.

**Auth flow:**
1. User submits login/register form
2. Frontend calls `POST /api/auth/login` or `POST /api/auth/register`
3. Backend (integrated with Scalekit) returns user + session token
4. Token stored in `localStorage` and attached to all subsequent requests
5. On app load, `GET /api/auth/session` validates the session

## API Endpoints Expected

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/session` | Validate session |
| GET | `/api/user/dashboard/stats` | Dashboard statistics |
| GET | `/api/user/topics` | List topics |
| POST | `/api/user/topics` | Create topic |
| DELETE | `/api/user/topic/:id` | Delete topic |
| GET | `/api/user/posts` | List posts |
| GET | `/api/user/keys` | Get API keys |
| POST | `/api/user/keys` | Create API keys |
| PATCH | `/api/user/keys` | Update API keys |

## Design System

- **Dark mode only** — no light mode or theme toggle
- Color palette defined in `tailwind.config.js`
- Typography: Syne (display/headings) + DM Sans (body) + JetBrains Mono (code)
- Grid-based layout with animated page transitions

## Build

```bash
npm run build
```
