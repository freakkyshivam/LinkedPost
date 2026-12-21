import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Linkedin, Eye, EyeOff, AlertTriangle, Loader2, Mail, Lock, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { authService } from '../services/auth.service';
import { extractErrorMessage } from '../../../lib/api';

/* ─── Google SVG icon ─── */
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

export function LoginPage() {
  const { isAuthenticated, redirectToGoogle, refreshSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');

  /* URL error param from OAuth redirects (e.g. ?error=oauth_failed) */
  const oauthError = searchParams.get('error');
  const oauthErrorMsg: Record<string, string> = {
    oauth_failed:      'Authentication failed. Please try again.',
    session_conflict:  'Another session is already active.',
    missing_code:      'OAuth code missing. Please try again.',
    invalid_state:     'Invalid OAuth state. Please try again.',
    no_email:          'Could not retrieve your email from Google.',
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('Email is required.'); return; }
    if (!password)     { setError('Password is required.'); return; }

    setError('');
    setIsLoading(true);
    try {
      const res = await authService.loginWithEmail(email.trim(), password);
      console.log(res);
      
      if (res.success && res.data) {       
        await refreshSession();
        navigate('/dashboard', { replace: true });
      }else if( res.isActiveSession ){    
        navigate('/auth/active-session',{replace : true})
      }else if( res.is2Fa ){     
        navigate('/auth/2fa/verify',{replace : true})
      }
       else {
        setError(res.msg || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Login failed. Please check your credentials.'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const displayedError = error || (oauthError ? (oauthErrorMsg[oauthError] ?? 'Authentication error. Please try again.') : '');

  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-between p-4 relative overflow-hidden">

      {/* ── Ambient background ── */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-glow-blue pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-glow-cyan pointer-events-none" />

      {/* Top action */}
      <div className="max-w-md w-full mx-auto flex justify-start pt-2">
        <Link
          to="/"
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors z-10"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to homepage
        </Link>
      </div>

      <div className="relative w-full max-w-md mx-auto my-auto py-8 animate-fade-in">

        {/* ── Brand header ── */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <div className="w-14 h-14 bg-accent-blue rounded-2xl flex items-center justify-center shadow-glow-md">
              <Linkedin className="w-7 h-7 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent-cyan rounded-full flex items-center justify-center border-2 border-bg-base">
              <Sparkles className="w-2.5 h-2.5 text-bg-base" />
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold text-text-primary tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-text-muted mt-1.5 text-center">
            Sign in to your LinkedPost account
          </p>
        </div>

        {/* ── Card ── */}
        <div className="bg-bg-surface border border-border-subtle rounded-2xl shadow-card overflow-hidden">

          {/* ── Google OAuth button ── */}
          <div className="p-6 pb-0">
            <button
              id="google-login-btn"
              onClick={redirectToGoogle}
              className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl
                bg-white text-gray-800 font-medium text-sm border border-gray-200
                hover:bg-gray-50 hover:border-gray-300 hover:shadow-md
                transition-all duration-200 shadow-sm"
            >
              <GoogleIcon className="w-5 h-5 shrink-0" />
              Continue with Google
            </button>
          </div>

          {/* ── Divider ── */}
          <div className="flex items-center gap-3 px-6 py-5">
            <div className="flex-1 h-px bg-border-subtle" />
            <span className="text-[11px] text-text-dim uppercase tracking-widest font-medium">or</span>
            <div className="flex-1 h-px bg-border-subtle" />
          </div>

          {/* ── Email + password form ── */}
          <form onSubmit={handleEmailLogin} className="px-6 pb-6 space-y-4">

            {/* Error banner */}
            {displayedError && (
              <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-accent-red/8 border border-accent-red/20 animate-slide-up">
                <AlertTriangle className="w-4 h-4 text-accent-red shrink-0 mt-0.5" />
                <p className="text-xs text-accent-red leading-relaxed">{displayedError}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-text-secondary mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  placeholder="you@example.com"
                  className="w-full h-10 pl-9 pr-4 rounded-lg text-sm
                    bg-bg-elevated border border-border-subtle
                    text-text-primary placeholder:text-text-dim
                    focus:outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/10
                    hover:border-border-default transition-all duration-150"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-xs font-medium text-text-secondary">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-accent-blue-bright hover:text-accent-cyan transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  placeholder="Enter your password"
                  className="w-full h-10 pl-9 pr-10 rounded-lg text-sm
                    bg-bg-elevated border border-border-subtle
                    text-text-primary placeholder:text-text-dim
                    focus:outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/10
                    hover:border-border-default transition-all duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                  tabIndex={-1}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full h-10 rounded-xl text-sm font-semibold
                bg-accent-blue hover:bg-accent-blue-bright text-white
                shadow-glow-sm hover:shadow-glow-md
                transition-all duration-200
                disabled:opacity-60 disabled:cursor-not-allowed
                flex items-center justify-center gap-2"
            >
              {isLoading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                : 'Sign In'}
            </button>

            {/* Register link */}
            <p className="text-center text-xs text-text-muted pt-1">
              Don't have an account?{' '}
              <Link to="/register" className="text-accent-blue-bright hover:text-accent-cyan font-medium transition-colors">
                Create one with Google
              </Link>
            </p>
          </form>
        </div>

        {/* ── Terms ── */}
        <p className="text-[11px] text-text-dim text-center mt-5 leading-relaxed px-4">
          By continuing, you agree to LinkedPost's{' '}
          <span className="text-text-muted">Terms of Service</span>
          {' '}and{' '}
          <span className="text-text-muted">Privacy Policy</span>.
        </p>
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-md mx-auto text-center py-4 border-t border-border-subtle/30">
        <p className="text-[11px] text-text-dim">
          © {new Date().getFullYear()} LinkedPost. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
