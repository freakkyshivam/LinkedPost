import { useState, useEffect } from 'react';
import { useNavigate, NavLink, Link } from 'react-router-dom';
import {
  Linkedin, ArrowRight, LogOut, LayoutDashboard, Menu, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';

const NAV_LINKS = [
  { label: 'Features',     href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'FAQ',          href: '/faq' },
  { label: 'Developer',    href: '/developer' },
  { label: 'Contact',      href: 'mailto:skc722768@gmail.com' },
];

/* ─── Google icon ─── */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export function Navbar() {
  const { isAuthenticated, user, logout, redirectToGoogle } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]     = useState(false);

  /* Shadow the navbar when user scrolls down */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Close mobile menu on route change */
  const closeMobile = () => setMobileOpen(false);

  const getLinkHref = (href: string) => {
    const isAnchor = href.startsWith('/#');
    const path = window.location.pathname;
    return isAnchor && path === '/'
      ? href.substring(1)
      : href;
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-bg-base/85 backdrop-blur-md border-b
          transition-all duration-200
          ${scrolled ? 'border-border-default shadow-card' : 'border-border-subtle'}`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">

          {/* ── Brand ── */}
          <button
            onClick={() => { navigate('/'); closeMobile(); }}
            className="flex items-center gap-2.5 shrink-0"
            aria-label="Go to homepage"
          >
            <div className="w-9 h-9 bg-accent-blue rounded-xl flex items-center justify-center shadow-glow-sm">
              <Linkedin className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-lg font-bold text-text-primary tracking-tight">
              LinkedPost
            </span>
            <span className="text-[9px] font-bold text-accent-blue-bright bg-accent-blue/10 border border-accent-blue/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">v2</span>
          </button>

          {/* ── Desktop nav links ── */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => {
              const isAnchor = link.href.startsWith('/#');
              const isExternal = link.href.startsWith('mailto:') || link.href.startsWith('http');
              
              if (isAnchor) {
                return (
                  <a
                    key={link.href}
                    href={getLinkHref(link.href)}
                    className="text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2 rounded-lg hover:bg-bg-overlay"
                  >
                    {link.label}
                  </a>
                );
              } else if (isExternal) {
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2 rounded-lg hover:bg-bg-overlay"
                  >
                    {link.label}
                  </a>
                );
              } else {
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className="text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2 rounded-lg hover:bg-bg-overlay"
                  >
                    {link.label}
                  </Link>
                );
              }
            })}
          </div>

          {/* ── Right-side actions ── */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              /* ── Authenticated ── */
              <>
                {/* User chip */}
                <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-bg-surface border border-border-subtle">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shrink-0">
                    {user.avatar
                      ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-lg" />
                      : <span className="text-xs font-bold text-white">{user.name?.[0] ?? '?'}</span>
                    }
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-text-primary leading-none">{user.name}</p>
                    <p className="text-[11px] text-text-muted leading-none mt-0.5">{user.email}</p>
                  </div>
                </div>

                <Button
                  onClick={() => navigate('/dashboard')}
                  size="md"
                  variant="ghost"
                  className="hidden sm:flex"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>

                <button
                  onClick={() => logout()}
                  className="flex items-center gap-1.5 text-xs text-text-muted hover:text-accent-red transition-colors px-2 py-2"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              /* ── Unauthenticated ── */
              <>
                {/* Sign in — desktop */}
                <Link
                  to="/login"
                  className="hidden md:block text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2"
                >
                  Sign In
                </Link>

                {/* Get Started with Google — desktop */}
                <button
                  onClick={redirectToGoogle}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl
                    bg-white text-gray-800 font-semibold text-sm border border-gray-200
                    hover:bg-gray-50 hover:border-gray-300 hover:shadow-md
                    transition-all duration-200 shadow-sm"
                >
                  <GoogleIcon className="w-4 h-4 shrink-0" />
                  Get Started
                </button>
              </>
            )}

            {/* Hamburger — mobile only */}
            <button
              onClick={() => setMobileOpen(v => !v)}
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg
                bg-bg-surface border border-border-subtle text-text-muted hover:text-text-primary
                hover:border-border-default transition-all"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* ── Mobile dropdown menu ── */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border-subtle bg-bg-surface/95 backdrop-blur-md animate-slide-up">
            <div className="max-w-6xl mx-auto px-6 py-4 space-y-1">
              {/* Main Links */}
              {NAV_LINKS.map(link => {
                const isAnchor = link.href.startsWith('/#');
                const isExternal = link.href.startsWith('mailto:') || link.href.startsWith('http');
                
                if (isAnchor) {
                  return (
                    <a
                      key={link.href}
                      href={getLinkHref(link.href)}
                      onClick={closeMobile}
                      className="block text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2.5 rounded-lg hover:bg-bg-overlay"
                    >
                      {link.label}
                    </a>
                  );
                } else if (isExternal) {
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={closeMobile}
                      className="block text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2.5 rounded-lg hover:bg-bg-overlay"
                    >
                      {link.label}
                    </a>
                  );
                } else {
                  return (
                    <Link
                      key={link.href}
                      to={link.href}
                      onClick={closeMobile}
                      className="block text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2.5 rounded-lg hover:bg-bg-overlay"
                    >
                      {link.label}
                    </Link>
                  );
                }
              })}

              <div className="h-px bg-border-subtle my-3" />

              {isAuthenticated && user ? (
                /* Authenticated Mobile Actions */
                <div className="space-y-3 pt-1">
                  {/* User info display */}
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-bg-elevated border border-border-subtle">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shrink-0">
                      {user.avatar
                        ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-lg" />
                        : <span className="text-xs font-bold text-white">{user.name?.[0] ?? '?'}</span>
                      }
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-primary leading-none">{user.name}</p>
                      <p className="text-[10px] text-text-muted leading-none mt-0.5">{user.email}</p>
                    </div>
                  </div>

                  <Link
                    to="/dashboard"
                    onClick={closeMobile}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
                      bg-bg-overlay border border-border-subtle hover:border-border-default
                      text-xs font-semibold text-text-primary transition-all"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Go to Dashboard
                  </Link>

                  <button
                    onClick={() => { logout(); closeMobile(); }}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
                      bg-accent-red/10 border border-accent-red/20 hover:bg-accent-red/20
                      text-xs font-semibold text-accent-red transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              ) : (
                /* Unauthenticated Mobile Actions */
                <>
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className="block text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2.5 rounded-lg hover:bg-bg-overlay"
                  >
                    Sign In
                  </Link>

                  <button
                    onClick={() => { redirectToGoogle(); closeMobile(); }}
                    className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl
                      bg-white text-gray-800 font-semibold text-sm border border-gray-200
                      hover:bg-gray-50 transition-all duration-200 shadow-sm mt-1"
                  >
                    <GoogleIcon className="w-4 h-4 shrink-0" />
                    Get Started with Google
                  </button>

                  <Link
                    to="/register"
                    onClick={closeMobile}
                    className="block text-center text-xs text-text-muted py-1.5"
                  >
                    Create account →
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}