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

Vite loads `/src/app/main.tsx` from `index.html`. The entry imports `app/index.css` and `app/App.tsx`, which owns the React Router paths and provider order.

| Under `src/features/` | Contents |
|---|---|
| `auth/` | Sign-in, registration, callbacks, session conflicts, password recovery, 2FA verification, route guard and auth services |
| `dashboard/` | Dashboard page and data aggregation |
| `home/` | Landing page, FAQ, developer page and showcase components |
| `posts/` | Listing, composing, reviewing and publishing posts, including the scheduled queue |
| `scheduler/` | Topic schedules |
| `settings/` | Onboarding, API keys, preferences, posting schedule, password and 2FA setup |
| `topics/` | Topic management |

Pages, components and services live with their feature. Shared UI primitives and the navbar stay in `components/`. The dashboard shell lives in `layouts/`. Auth and toast providers remain in `context/`. Shared types stay in `types/index.ts` because the file contains contracts used by several features. The `@/*` TypeScript alias still points to `src/*`. The global stylesheet and the Tailwind source glob continue to cover the entire app.

<details>
<summary>Complete frontend/src tree (60 files)</summary>

```text
frontend/src/
├── app/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── components/
│   ├── ui/
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Dialog.tsx
│   │   ├── Input.tsx
│   │   └── Spinner.tsx
│   └── Navbar.tsx
├── context/
│   ├── AuthContext.tsx
│   └── ToastContext.tsx
├── features/
│   ├── auth/
│   │   ├── components/
│   │   │   └── ProtectedRoute.tsx
│   │   ├── pages/
│   │   │   ├── ActiveSessionPage.tsx
│   │   │   ├── AuthCallbackPage.tsx
│   │   │   ├── AuthErrorPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── TwoFactorVerifyPage.tsx
│   │   └── services/
│   │       ├── auth.service.ts
│   │       └── two-factor.service.ts
│   ├── dashboard/
│   │   ├── pages/
│   │   │   └── DashboardPage.tsx
│   │   └── services/
│   │       └── dashboard.service.ts
│   ├── home/
│   │   ├── components/
│   │   │   ├── CTASection.tsx
│   │   │   ├── DeveloperSection.tsx
│   │   │   ├── FAQSection.tsx
│   │   │   ├── FeatureShowcaseModal.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── HomeFooter.tsx
│   │   │   ├── HowItWorksSection.tsx
│   │   │   └── PricingSection.tsx
│   │   └── pages/
│   │       ├── DeveloperPage.tsx
│   │       ├── FAQPage.tsx
│   │       └── HomePage.tsx
│   ├── posts/
│   │   ├── pages/
│   │   │   ├── ManualPostPage.tsx
│   │   │   ├── PostsPage.tsx
│   │   │   ├── ReviewPostPage.tsx
│   │   │   └── ScheduledQueuePage.tsx
│   │   └── services/
│   │       └── post.service.ts
│   ├── scheduler/
│   │   ├── pages/
│   │   │   └── SchedulerPage.tsx
│   │   └── services/
│   │       └── scheduler.service.ts
│   ├── settings/
│   │   ├── components/
│   │   │   ├── PostingSchedulerCard.tsx
│   │   │   ├── SettingsModals.tsx
│   │   │   └── UserPreferencesCard.tsx
│   │   ├── pages/
│   │   │   ├── APIKeysPage.tsx
│   │   │   ├── OnboardingPage.tsx
│   │   │   ├── SetPasswordPage.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   └── TwoFactorSetupPage.tsx
│   │   └── services/
│   │       ├── key.service.ts
│   │       └── user.service.ts
│   └── topics/
│       ├── pages/
│       │   └── TopicsPage.tsx
│       └── services/
│           └── topic.service.ts
├── layouts/
│   └── DashboardLayout.tsx
├── lib/
│   ├── api.ts
│   └── utils.ts
├── types/
│   └── index.ts
└── vite-env.d.ts
```

</details>

<details>
<summary>Frontend migration by file (47 moves)</summary>

Paths are relative to `frontend/src/`. The last column counts updated import and re-export paths in each file. A zero means the file moved intact. The comparison starts after the V1 and V2 route migration.

| Previous path | Current path | Paths updated |
|---|---|---:|
| `App.tsx` | `app/App.tsx` | 27 |
| `components/ProtectedRoute.tsx` | `features/auth/components/ProtectedRoute.tsx` | 2 |
| `components/home/CTASection.tsx` | `features/home/components/CTASection.tsx` | 2 |
| `components/home/DeveloperSection.tsx` | `features/home/components/DeveloperSection.tsx` | 0 |
| `components/home/FAQSection.tsx` | `features/home/components/FAQSection.tsx` | 0 |
| `components/home/FeaturesSection.tsx` | `features/home/components/FeaturesSection.tsx` | 0 |
| `components/home/HeroSection.tsx` | `features/home/components/HeroSection.tsx` | 2 |
| `components/home/HomeFooter.tsx` | `features/home/components/HomeFooter.tsx` | 0 |
| `components/home/HowItWorksSection.tsx` | `features/home/components/HowItWorksSection.tsx` | 0 |
| `components/home/PricingSection.tsx` | `features/home/components/PricingSection.tsx` | 1 |
| `components/settings/PostingSchedulerCard.tsx` | `features/settings/components/PostingSchedulerCard.tsx` | 0 |
| `components/settings/SettingsModals.tsx` | `features/settings/components/SettingsModals.tsx` | 4 |
| `components/settings/UserPreferencesCard.tsx` | `features/settings/components/UserPreferencesCard.tsx` | 0 |
| `components/ui/FeatureShowcaseModal.tsx` | `features/home/components/FeatureShowcaseModal.tsx` | 1 |
| `context/AuthContext.tsx` | Unchanged | 1 |
| `index.css` | `app/index.css` | 0 |
| `main.tsx` | `app/main.tsx` | 0 |
| `pages/APIKeysPage.tsx` | `features/settings/pages/APIKeysPage.tsx` | 7 |
| `pages/ActiveSessionPage.tsx` | `features/auth/pages/ActiveSessionPage.tsx` | 4 |
| `pages/AuthCallbackPage.tsx` | `features/auth/pages/AuthCallbackPage.tsx` | 2 |
| `pages/AuthErrorPage.tsx` | `features/auth/pages/AuthErrorPage.tsx` | 2 |
| `pages/DashboardPage.tsx` | `features/dashboard/pages/DashboardPage.tsx` | 7 |
| `pages/DeveloperPage.tsx` | `features/home/pages/DeveloperPage.tsx` | 2 |
| `pages/FAQPage.tsx` | `features/home/pages/FAQPage.tsx` | 2 |
| `pages/ForgotPasswordPage.tsx` | `features/auth/pages/ForgotPasswordPage.tsx` | 1 |
| `pages/HomePage.tsx` | `features/home/pages/HomePage.tsx` | 7 |
| `pages/LoginPage.tsx` | `features/auth/pages/LoginPage.tsx` | 3 |
| `pages/ManualPostPage.tsx` | `features/posts/pages/ManualPostPage.tsx` | 9 |
| `pages/OnboardingPage.tsx` | `features/settings/pages/OnboardingPage.tsx` | 5 |
| `pages/PostsPage.tsx` | `features/posts/pages/PostsPage.tsx` | 6 |
| `pages/RegisterPage.tsx` | `features/auth/pages/RegisterPage.tsx` | 1 |
| `pages/ReviewPostPage.tsx` | `features/posts/pages/ReviewPostPage.tsx` | 4 |
| `pages/ScheduledQueuePage.tsx` | `features/posts/pages/ScheduledQueuePage.tsx` | 7 |
| `pages/SchedulerPage.tsx` | `features/scheduler/pages/SchedulerPage.tsx` | 10 |
| `pages/SetPasswordPage.tsx` | `features/settings/pages/SetPasswordPage.tsx` | 4 |
| `pages/SettingsPage.tsx` | `features/settings/pages/SettingsPage.tsx` | 9 |
| `pages/TopicsPage.tsx` | `features/topics/pages/TopicsPage.tsx` | 7 |
| `pages/TwoFactorSetupPage.tsx` | `features/settings/pages/TwoFactorSetupPage.tsx` | 3 |
| `pages/TwoFactorVerifyPage.tsx` | `features/auth/pages/TwoFactorVerifyPage.tsx` | 4 |
| `services/api.ts` | `lib/api.ts` | 0 |
| `services/authService.ts` | `features/auth/services/auth.service.ts` | 1 |
| `services/dashboardService.ts` | `features/dashboard/services/dashboard.service.ts` | 2 |
| `services/keyService.ts` | `features/settings/services/key.service.ts` | 2 |
| `services/postService.ts` | `features/posts/services/post.service.ts` | 2 |
| `services/schedulerService.ts` | `features/scheduler/services/scheduler.service.ts` | 2 |
| `services/topicService.ts` | `features/topics/services/topic.service.ts` | 2 |
| `services/twoFactorService.ts` | `features/auth/services/two-factor.service.ts` | 1 |
| `services/user.service.ts` | `features/settings/services/user.service.ts` | 1 |

</details>

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your backend URL in `VITE_API_BASE_URL`.

### 3. Start development server

```bash
npm run dev
```

## Authentication and API versions

`context/AuthContext.tsx` loads the session through the auth service. The shared Axios client in `lib/api.ts` sends credentials and uses `POST /api/v1/auth/refresh` to retry requests after a 401. The initial session lookup uses a separate Axios request to `GET /api/v2/user/me`.

The UI uses V1 for LinkedIn login and connection, logout, active sessions, profile updates, API keys, topics and topic schedules. V2 supplies Google and password login, 2FA, onboarding, preferences, user schedules and posts. The dashboard combines V2 posts and schedules with V1 keys. See the [backend versioning notes](../README.md#adding-an-api-version).

## Design System

- **Dark mode only** — no light mode or theme toggle
- Color palette defined in `tailwind.config.js`
- Typography: Syne (display/headings) + DM Sans (body) + JetBrains Mono (code)
- Grid-based layout with animated page transitions

## Build

```bash
npm run build
```
