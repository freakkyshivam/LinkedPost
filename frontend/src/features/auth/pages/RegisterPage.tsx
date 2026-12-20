import { Link } from 'react-router-dom';
import { Linkedin, ShieldCheck, Zap, BarChart2, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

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

const features = [
  {
    icon: Zap,
    title: 'AI-Powered Posts',
    description: 'Generate compelling LinkedIn content in seconds with GPT-4, Gemini, and Claude.',
  },
  {
    icon: BarChart2,
    title: 'Smart Scheduling',
    description: 'Schedule posts at optimal times with our intelligent automation engine.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by Design',
    description: 'Your data is protected with industry-standard encryption and 2FA support.',
  },
];

export function RegisterPage() {
  const { redirectToGoogle } = useAuth();

  return (
    <div className="min-h-screen bg-bg-base flex relative overflow-hidden">

      {/* ── Ambient background ── */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute top-0 left-1/3 w-[600px] h-[500px] bg-glow-blue pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-glow-cyan pointer-events-none" />

      {/* ── Left panel — feature showcase (hidden on mobile) ── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-accent-blue rounded-xl flex items-center justify-center shadow-glow-sm">
            <Linkedin className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-text-primary">LinkedPost</span>
        </div>

        {/* Hero copy */}
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-4xl font-bold text-text-primary leading-tight mb-4">
              Automate your{' '}
              <span className="text-gradient">LinkedIn presence</span>{' '}
              with AI
            </h2>
            <p className="text-text-muted text-base leading-relaxed max-w-sm">
              Join thousands of professionals who save hours every week by automating their LinkedIn content strategy.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-5">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-accent-blue-bright" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary mb-0.5">{title}</p>
                  <p className="text-xs text-text-muted leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social proof */}
        <p className="text-[11px] text-text-dim">
          Trusted by 10,000+ LinkedIn creators worldwide
        </p>
      </div>

      {/* ── Right panel — sign-up form ── */}
      <div className="flex-1 flex flex-col justify-between p-6 lg:p-12 relative">
        {/* Top action */}
        <div className="flex justify-start pt-2">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors z-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to homepage
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8 animate-fade-in">

          {/* Mobile brand (only on small screens) */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-accent-blue rounded-xl flex items-center justify-center shadow-glow-sm">
              <Linkedin className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-base font-bold text-text-primary">LinkedPost</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-accent-cyan" />
              <span className="text-xs font-semibold text-accent-cyan uppercase tracking-widest">Free to start</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-text-primary tracking-tight mb-2">
              Create your account
            </h1>
            <p className="text-sm text-text-muted">
              Sign up instantly with your Google account — no forms, no hassle.
            </p>
          </div>

          {/* Card */}
          <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-card">

            {/* Google button */}
            <button
              id="register-google-btn"
              onClick={redirectToGoogle}
              className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl
                bg-white text-gray-800 font-semibold text-sm border border-gray-200
                hover:bg-gray-50 hover:border-gray-300 hover:shadow-md
                transition-all duration-200 shadow-sm mb-5"
            >
              <GoogleIcon className="w-5 h-5 shrink-0" />
              Continue with Google
            </button>

            {/* What you get */}
            <div className="space-y-2.5 py-4 border-t border-border-subtle">
              {[
                'Free AI post generation (limited)',
                'Unlimited topic management',
                'LinkedIn auto-publishing',
                'Two-factor authentication support',
              ].map(item => (
                <div key={item} className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-accent-emerald/15 border border-accent-emerald/30 flex items-center justify-center shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-emerald" />
                  </div>
                  <span className="text-xs text-text-muted">{item}</span>
                </div>
              ))}
            </div>

            {/* Sign in link */}
            <p className="text-center text-xs text-text-muted pt-4 border-t border-border-subtle mt-4">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-accent-blue-bright hover:text-accent-cyan font-medium transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* Terms */}
          <p className="text-[11px] text-text-dim text-center mt-5 leading-relaxed px-4">
            By creating an account, you agree to LinkedPost's{' '}
            <span className="text-text-muted">Terms of Service</span>
            {' '}and{' '}
            <span className="text-text-muted">Privacy Policy</span>.
            {' '}We'll never post without your permission.
          </p>
        </div>

        {/* Footer */}
        <footer className="w-full max-w-md mx-auto text-center pt-6 border-t border-border-subtle/30">
          <p className="text-[11px] text-text-dim">
            © {new Date().getFullYear()} LinkedPost. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
