import { useState } from 'react';
import {
  ArrowLeft, GitBranch, Layers, Shield, User, FileText, Key,
  Sparkles, Cpu, Bell, Zap, Lock, RefreshCw, CheckCircle2,
  ExternalLink, BookOpen, Maximize2, X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── Image lightbox ───────────────────────────────────────────────────────────

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-bg-surface border border-border-subtle flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
      <img
        src={src}
        alt={alt}
        className="max-w-full max-h-[90vh] rounded-2xl border border-border-subtle object-contain shadow-2xl"
        onClick={e => e.stopPropagation()}
      />
    </div>
  );
}

// ─── Workflow image card ──────────────────────────────────────────────────────

interface WorkflowCardProps {
  title: string;
  subtitle: string;
  version: 'V1' | 'V2' | 'Both';
  module: string;
  imageSrc: string;
  description: string;
  highlights: string[];
}

function WorkflowCard({ title, subtitle, version, module, imageSrc, description, highlights }: WorkflowCardProps) {
  const [lightbox, setLightbox] = useState(false);

  const versionCls =
    version === 'V2'   ? 'bg-accent-blue/10 border-accent-blue/30 text-accent-blue-bright' :
    version === 'V1'   ? 'bg-bg-elevated border-border-default text-text-secondary' :
                         'bg-accent-cyan/10 border-accent-cyan/25 text-accent-cyan';

  return (
    <>
      {lightbox && <Lightbox src={imageSrc} alt={title} onClose={() => setLightbox(false)} />}

      <div className="bg-bg-surface border border-border-subtle rounded-2xl overflow-hidden hover:border-border-default transition-all duration-200 group">
        {/* Image area */}
        <div className="relative bg-bg-base overflow-hidden">
          <img
            src={imageSrc}
            alt={title}
            className="w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.01]"
            style={{ maxHeight: '420px' }}
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-bg-base/0 group-hover:bg-bg-base/20 transition-colors duration-200" />
          <button
            onClick={() => setLightbox(true)}
            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-base/80 backdrop-blur-sm border border-border-subtle text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            <Maximize2 className="w-3 h-3" /> Expand
          </button>
        </div>

        {/* Card body */}
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-md uppercase tracking-wider ${versionCls}`}>
                  {version}
                </span>
                <span className="text-[10px] bg-bg-elevated border border-border-subtle text-text-muted px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider">
                  {module}
                </span>
              </div>
              <h3 className="font-display font-bold text-text-primary text-sm leading-tight">{title}</h3>
              <p className="text-[11px] text-text-muted">{subtitle}</p>
            </div>
          </div>

          <p className="text-[11px] text-text-secondary leading-relaxed">{description}</p>

          {/* Highlights */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {highlights.map((h, i) => (
              <span key={i} className="flex items-center gap-1 text-[10px] bg-bg-elevated border border-border-subtle/60 text-text-muted px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-2.5 h-2.5 text-accent-emerald shrink-0" />
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Workflow data ────────────────────────────────────────────────────────────

const WORKFLOWS: WorkflowCardProps[] = [
  {
    title: 'System Architecture Overview',
    subtitle: 'Full-stack component map and data flow',
    version: 'Both',
    module: 'System',
    imageSrc: '/system_architecture_1782023574262.png',
    description: 'End-to-end architecture showing how the React frontend communicates with Express backend via JWT cookies, how node-cron triggers BullMQ jobs, how workers call AI providers and LinkedIn API, and how Redis and PostgreSQL back every layer.',
    highlights: ['React + Vite frontend', 'Express + Drizzle backend', 'BullMQ + Redis queues', 'PostgreSQL DB', 'node-cron scheduler'],
  },
  {
    title: 'Auth V1 — Google & LinkedIn OAuth',
    subtitle: 'CSRF-protected dual OAuth login flows',
    version: 'V1',
    module: 'Auth',
    imageSrc: '/auth_v1_oauth_flows_1782023597032.png',
    description: 'Side-by-side Google and LinkedIn OAuth 2.0 login flows. Both generate a CSRF state token, redirect to the OAuth consent page, validate the callback state, exchange the authorization code for an access token, find or create the user in DB, and handle duplicate session conflicts.',
    highlights: ['CSRF state protection', 'AES-encrypted LinkedIn token', 'Duplicate session detection', 'Welcome email for new users', 'access_token + sid cookies'],
  },
  {
    title: 'Auth V2 — Email Login + 2FA Verification',
    subtitle: 'argon2 password verification with 2FA interrupt flow',
    version: 'V2',
    module: 'Auth',
    imageSrc: '/auth_v2_email_2fa_flow_1782023622461.png',
    description: 'V2 email + password login flow with argon2 hash verification. If 2FA is enabled the flow is interrupted — the frontend redirects to the 2FA verify page where the user can enter a TOTP code or a one-time backup code (SHA-256 hashed, deleted from DB after use).',
    highlights: ['argon2 password hashing', 'loginRateLimit applied', 'TOTP 6-digit verification', 'Backup codes (one-time)', 'pendingUserId session state'],
  },
  {
    title: 'Auth V2 — Forgot & Reset Password',
    subtitle: 'Two-step OTP flow with Redis TTL and replay protection',
    version: 'V2',
    module: 'Auth',
    imageSrc: '/forgot_password_reset_flow_1782023742951.png',
    description: 'Forgot password generates an 8-digit OTP stored in Redis with a 10-minute TTL. The endpoint always returns 200 to prevent email enumeration. Reset password validates the OTP, hashes the new password with argon2, sends a security alert email with IP + device + timestamp, and deletes the OTP to prevent replay attacks.',
    highlights: ['8-digit OTP via email', 'Redis TTL: 10 minutes', 'Prevents email enumeration', 'argon2 password hashing', 'Replay attack prevention'],
  },
  {
    title: '2FA — Setup & Disable Flows',
    subtitle: 'TOTP secret + QR code generation and identity-verified disable',
    version: 'V2',
    module: '2FA',
    imageSrc: '/twofa_setup_disable_flow_1782023646987.png',
    description: 'Setup: generates a TOTP secret and QR code for Google Authenticator or Authy, stored temporarily in session. On TOTP verification a DB transaction activates 2FA, persists the secret, and generates 10 SHA-256-hashed backup codes shown only once. Disable: supports OTP email or argon2 password verification to clear all 2FA data in a transaction.',
    highlights: ['TOTP secret generation', 'Base64 QR code URL', '10 backup codes (SHA-256)', 'OTP or password to disable', 'Full DB transaction'],
  },
  {
    title: 'Posts Engine — AI Generation & Publish',
    subtitle: 'Preview-only AI generation then manual LinkedIn publish',
    version: 'V1',
    module: 'Posts',
    imageSrc: '/posts_ai_publish_flow_1782023670624.png',
    description: 'Phase 1: AI generation fetches and AES-decrypts the user\'s API key then calls the selected provider (Gemini / OpenAI / Claude / Groq) with topic context — returns a preview array without saving. Phase 2: manual publish fetches the LinkedIn token, calls the LinkedIn API, updates post status to "posted", increments topic post_count, and queues a success email.',
    highlights: ['AES key decryption', '4 AI providers supported', 'Preview before save', 'LinkedIn token validation', 'post_count tracking'],
  },
  {
    title: 'Scheduler / Automation Module',
    subtitle: 'Cron expression builder and schedule pause/resume',
    version: 'V1',
    module: 'Automation',
    imageSrc: '/scheduler_automation_flow_1782023719590.png',
    description: 'Validates schedule_option (daily, every_2_days, weekly, weekdays) and time values (hour 0-23, minute 0-59), converts to a cron expression, calculates next_run_time, and upserts into the scheduler table with is_active=true. DELETE only sets is_active=false — the record is preserved for reactivation.',
    highlights: ['4 schedule options', 'Cron expression builder', 'next_run_time calculated', 'Soft-delete (is_active)', 'UPSERT on re-schedule'],
  },
  {
    title: 'Background Worker Pipeline',
    subtitle: 'node-cron → BullMQ → Worker → LinkedIn → Email',
    version: 'Both',
    module: 'Workers',
    imageSrc: '/background_worker_pipeline_1782023696134.png',
    description: 'node-cron polls every minute for due schedules, pushes jobs to BullMQ (Redis-backed), workers fetch and decrypt the AI key, call the AI provider, save the pending post, fetch the LinkedIn token, call the LinkedIn API, update post status, increment topic count, and queue a notification email. Failures update status to "failed" and queue error emails.',
    highlights: ['node-cron: every minute', 'BullMQ + ioRedis queue', 'AI key AES decrypt', '4 AI providers', 'LinkedIn API publish', 'Failure email alerts'],
  },
  {
    title: 'End-to-End User Journey',
    subtitle: '6-phase lifecycle from first visit to full automation',
    version: 'Both',
    module: 'Journey',
    imageSrc: '/end_to_end_user_journey_1782023771734.png',
    description: 'Complete user lifecycle across 6 phases: Onboarding (OAuth login, welcome email), Account Setup (AI key, LinkedIn connect, optional 2FA/password), Content Config (create topic, set schedule, preview AI content), Automation Running (cron → BullMQ → Worker → LinkedIn), Post Management (history, manual publish, delete), Maintenance (key rotation, 2FA management).',
    highlights: ['OAuth onboarding', 'AI key setup', 'Schedule creation', 'Auto-publish flow', 'Post management', 'Security maintenance'],
  },
];

// ─── Module Filter Config ─────────────────────────────────────────────────────

const MODULE_FILTERS = [
  { label: 'All',        value: 'All',        icon: <Layers className="w-3.5 h-3.5" /> },
  { label: 'System',     value: 'System',     icon: <Cpu className="w-3.5 h-3.5" /> },
  { label: 'Auth',       value: 'Auth',       icon: <Lock className="w-3.5 h-3.5" /> },
  { label: '2FA',        value: '2FA',        icon: <Shield className="w-3.5 h-3.5" /> },
  { label: 'User',       value: 'User',       icon: <User className="w-3.5 h-3.5" /> },
  { label: 'Topics',     value: 'Topics',     icon: <FileText className="w-3.5 h-3.5" /> },
  { label: 'Keys',       value: 'Keys',       icon: <Key className="w-3.5 h-3.5" /> },
  { label: 'Posts',      value: 'Posts',      icon: <Sparkles className="w-3.5 h-3.5" /> },
  { label: 'Automation', value: 'Automation', icon: <Zap className="w-3.5 h-3.5" /> },
  { label: 'Workers',    value: 'Workers',    icon: <RefreshCw className="w-3.5 h-3.5" /> },
  { label: 'Notify',     value: 'Notifications', icon: <Bell className="w-3.5 h-3.5" /> },
  { label: 'Journey',    value: 'Journey',    icon: <GitBranch className="w-3.5 h-3.5" /> },
];

// ─── Claude badge ─────────────────────────────────────────────────────────────

function ClaudeBadge() {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-accent-amber/25 bg-accent-amber/8 text-[11px] font-semibold text-accent-amber select-none">
      {/* Anthropic-style icon */}
      <svg width="14" height="14" viewBox="0 0 32 32" fill="none" className="shrink-0">
        <path d="M22.4 6H18l-6 20h4.4l1.2-4h4.8l1.2 4H28L22.4 6zm-2.4 12.4 1.6-5.6 1.6 5.6h-3.2z" fill="currentColor" />
        <path d="M9.6 6H5.6L0 26h4.4l1.2-4h4.8L11.6 26H16L9.6 6zm-2.4 12.4 1.6-5.6 1.6 5.6H7.2z" fill="currentColor" opacity="0.5"/>
      </svg>
      Diagrams generated by Claude Sonnet 4.6
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function WorkflowsPage() {
  const [moduleFilter, setModuleFilter] = useState('All');
  const [versionFilter, setVersionFilter] = useState<'All' | 'V1' | 'V2'>('All');

  const filtered = WORKFLOWS.filter(w => {
    const modOk = moduleFilter === 'All' || w.module === moduleFilter;
    const verOk = versionFilter === 'All' || w.version === versionFilter || w.version === 'Both';
    return modOk && verOk;
  });

  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-between pt-16">
      {/* Navbar is in App.tsx (DocsNavbar) */}

      <main className="flex-1 py-12 px-4 sm:px-6 relative overflow-hidden">
        {/* Background glows */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-glow-blue/15 pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-glow-cyan/10 pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10 space-y-10">

          {/* ── Page Header ── */}
          <div className="space-y-4 border-b border-border-subtle/50 pb-8">
            <Link
              to="/docs"
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to API Reference
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div className="space-y-2.5">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight flex items-center gap-3">
                  <GitBranch className="w-8 h-8 text-accent-blue-bright" />
                  Core Workflows
                </h1>
                <p className="text-sm text-text-muted max-w-xl">
                  Visual flowchart diagrams for every module in LinkedPost — module-by-module, version-wise, with decision branches and outcome annotations.
                </p>
                {/* Claude badge */}
                <ClaudeBadge />
              </div>

              <div className="flex flex-col items-start sm:items-end gap-2">
                <div className="text-[11px] text-text-muted bg-bg-surface border border-border-subtle rounded-xl px-3 py-2">
                  <span className="font-bold text-text-secondary">{filtered.length}</span> of {WORKFLOWS.length} diagrams shown
                </div>
                <p className="text-[10px] text-text-dim">Click any diagram to expand full-size</p>
              </div>
            </div>
          </div>

          {/* ── Filters ── */}
          <div className="space-y-3">
            {/* Version */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider shrink-0">Version</p>
              <div className="flex bg-bg-surface border border-border-subtle p-0.5 rounded-xl">
                {(['All', 'V1', 'V2'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => setVersionFilter(v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      versionFilter === v
                        ? v === 'V2' ? 'bg-accent-blue text-white shadow-glow-sm'
                          : v === 'V1' ? 'bg-bg-elevated border border-border-subtle text-text-primary'
                          : 'bg-bg-elevated text-text-primary border border-border-subtle'
                        : 'text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {v === 'All' ? 'All Versions' : v === 'V2' ? 'V2 — Latest' : 'V1 — Legacy'}
                  </button>
                ))}
              </div>
            </div>

            {/* Module */}
            <div className="flex items-start gap-2.5 flex-wrap">
              <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider shrink-0 mt-1.5">Module</p>
              <div className="flex flex-wrap gap-1.5">
                {MODULE_FILTERS.map(f => (
                  <button
                    key={f.value}
                    onClick={() => setModuleFilter(f.value)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      moduleFilter === f.value
                        ? 'bg-accent-blue/15 border-accent-blue/25 text-accent-blue-bright'
                        : 'bg-bg-surface border-border-subtle text-text-muted hover:text-text-secondary hover:border-border-default'
                    }`}
                  >
                    {f.icon}{f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Workflow Grid ── */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <GitBranch className="w-10 h-10 text-text-dim" />
              <p className="text-sm text-text-muted">No workflows match these filters</p>
              <button
                onClick={() => { setModuleFilter('All'); setVersionFilter('All'); }}
                className="text-xs text-accent-blue-bright hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filtered.map((wf, i) => (
                <WorkflowCard key={i} {...wf} />
              ))}
            </div>
          )}

          {/* ── V1 vs V2 diff callout ── */}
          <div className="border-t border-border-subtle/50 pt-8">
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-accent-blue/15 rounded-xl flex items-center justify-center">
                  <Layers className="w-4 h-4 text-accent-blue-bright" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-text-primary text-sm">V1 vs V2 — What Changed?</h2>
                  <p className="text-[11px] text-text-muted">Key additions introduced in API version 2</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { label: 'Email + Password Login', note: 'POST /v2/auth/login with argon2 hashing + rate limiting', badge: 'V2' },
                  { label: 'Forgot / Reset Password', note: 'OTP via email, Redis TTL 10min, replay-attack prevention', badge: 'V2' },
                  { label: 'Full 2FA (TOTP)', note: 'Setup, login verify, 10 backup codes, enable/disable', badge: 'V2' },
                  { label: 'Redis-cached /me', note: 'user:me:{userId} cache (5 min TTL) + twoFactorEnabled/hasPassword fields', badge: 'V2' },
                  { label: 'Password Management', note: 'Set first password (OAuth users) + update existing password', badge: 'V2' },
                  { label: 'Google OAuth 2FA aware', note: 'V2 callback redirects to /auth/2fa/verify if 2FA enabled', badge: 'V2' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 bg-bg-elevated border border-border-subtle/60 rounded-xl">
                    <span className="text-[10px] font-bold border px-1.5 py-0.5 rounded bg-accent-blue/10 border-accent-blue/25 text-accent-blue-bright shrink-0 mt-0.5">
                      {item.badge}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-text-primary">{item.label}</p>
                      <p className="text-[10px] text-text-muted leading-relaxed mt-0.5">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── CTA links ── */}
          <div className="flex flex-wrap items-center justify-center gap-4 py-4">
            <Link
              to="/docs"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-blue text-white text-sm font-bold hover:bg-accent-blue/90 transition-colors shadow-glow-sm"
            >
              <BookOpen className="w-4 h-4" /> View API Reference
            </Link>
            <a
              href="https://github.com/freakkyshivam"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-bg-surface border border-border-subtle text-sm font-semibold text-text-secondary hover:text-text-primary hover:border-border-default transition-all"
            >
              <ExternalLink className="w-4 h-4" /> View on GitHub
            </a>
          </div>

        </div>
      </main>

      <footer className="border-t border-border-subtle/40 py-8 px-6 text-center">
        <p className="text-[11px] text-text-dim">© {new Date().getFullYear()} LinkedPost Documentation · Internal use only</p>
      </footer>
    </div>
  );
}
