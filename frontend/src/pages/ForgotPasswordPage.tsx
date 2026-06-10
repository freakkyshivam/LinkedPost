import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Linkedin,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';

/* ─── Step type ─── */
type Step = 'request' | 'verify' | 'success';

/* ─── OTP length matches backend generateOtp(8) ─── */
const OTP_LENGTH = 8;

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  /* ── Shared ── */
  const [step, setStep] = useState<Step>('request');

  /* ── Step 1: Request OTP ── */
  const [email, setEmail]         = useState('');
  const [reqLoading, setReqLoading] = useState(false);
  const [reqError, setReqError]   = useState('');

  /* ── Step 2: Verify OTP + new password ── */
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [password, setPassword]   = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [verLoading, setVerLoading] = useState(false);
  const [verError, setVerError]   = useState('');

  /* ── Resend cooldown ── */
  const [cooldown, setCooldown]   = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  /* Auto-focus first OTP box when entering step 2 */
  useEffect(() => {
    if (step === 'verify') {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  /* Cleanup interval */
  useEffect(() => () => { if (cooldownRef.current) clearInterval(cooldownRef.current); }, []);

  /* ── Step 1: Request OTP ── */
  const handleRequestOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email.trim()) { setReqError('Email is required.'); return; }
    setReqError('');
    setReqLoading(true);
    try {
      await api.post('/api/v2/auth/request/password/reset-otp', { email: email.trim() });
      setStep('verify');
      startCooldown();
    } catch (err) {
      setReqError(extractErrorMessage(err, 'Failed to send OTP. Please try again.'));
    } finally {
      setReqLoading(false);
    }
  };

  /* ── Resend cooldown ── */
  const startCooldown = () => {
    setCooldown(60);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { clearInterval(cooldownRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setVerError('');
    setReqLoading(true);
    try {
      await api.post('/api/v2/auth/request/password/reset-otp', { email: email.trim() });
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
      startCooldown();
    } catch (err) {
      setVerError(extractErrorMessage(err, 'Failed to resend OTP.'));
    } finally {
      setReqLoading(false);
    }
  };

  /* ── OTP input handlers ── */
  /* Valid OTP chars: uppercase A-Z (excl I, O) + digits 2-9 */
  const OTP_CHARSET = /[^A-HJ-NP-Z2-9]/gi;

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(OTP_CHARSET, '').toUpperCase().slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setVerError('');
    if (digit && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/[^A-HJ-NP-Z2-9]/gi, '').toUpperCase().slice(0, OTP_LENGTH);
    const next = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtpDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  /* ── Step 2: Verify OTP + reset password ── */
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpDigits.join('');
    if (otp.length < OTP_LENGTH) { setVerError(`Please enter the full ${OTP_LENGTH}-digit code.`); return; }
    if (!password)                { setVerError('New password is required.'); return; }
    if (password.length < 8)      { setVerError('Password must be at least 8 characters.'); return; }
    if (password !== confirmPw)   { setVerError('Passwords do not match.'); return; }

    setVerError('');
    setVerLoading(true);
    try {
      await api.post('/api/v2/auth/verify/password/reset-otp', { otp, password });
      setStep('success');
    } catch (err) {
      setVerError(extractErrorMessage(err, 'OTP verification failed. Please try again.'));
      if (extractErrorMessage(err, '').toLowerCase().includes('wrong otp') ||
          extractErrorMessage(err, '').toLowerCase().includes('expired')) {
        setOtpDigits(Array(OTP_LENGTH).fill(''));
        setTimeout(() => inputRefs.current[0]?.focus(), 80);
      }
    } finally {
      setVerLoading(false);
    }
  };

  const filledCount = otpDigits.filter(Boolean).length;

  /* ══════════════════════════════════════
     Render
  ══════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-between p-4 relative overflow-hidden">

      {/* ── Ambient glows ── */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-glow-blue pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-glow-cyan pointer-events-none" />

      {/* Back link */}
      <div className="max-w-md w-full mx-auto flex justify-start pt-2">
        <Link
          to="/login"
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors z-10"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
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
            {step === 'success' ? 'Password Reset!' : 'Reset Password'}
          </h1>
          <p className="text-sm text-text-muted mt-1.5 text-center">
            {step === 'request' && 'Enter your email and we\'ll send a reset code.'}
            {step === 'verify'  && `We sent a ${OTP_LENGTH}-digit code to ${email}`}
            {step === 'success' && 'Your password has been updated successfully.'}
          </p>
        </div>

        {/* ── Card ── */}
        <div className="bg-bg-surface border border-border-subtle rounded-2xl shadow-card overflow-hidden">

          {/* ════════ STEP 1 — Request OTP ════════ */}
          {step === 'request' && (
            <form onSubmit={handleRequestOtp} className="p-6 space-y-4">

              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-accent-blue text-white text-[10px] font-bold shrink-0">1</div>
                <span className="text-xs text-text-muted font-medium">Enter your email address</span>
                <div className="flex-1 h-px bg-border-subtle" />
                <div className="flex items-center justify-center w-6 h-6 rounded-full border border-border-subtle text-text-dim text-[10px] font-bold shrink-0">2</div>
              </div>

              {/* Error */}
              {reqError && (
                <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-accent-red/8 border border-accent-red/20 animate-slide-up">
                  <AlertTriangle className="w-4 h-4 text-accent-red shrink-0 mt-0.5" />
                  <p className="text-xs text-accent-red leading-relaxed">{reqError}</p>
                </div>
              )}

              {/* Email field */}
              <div>
                <label htmlFor="reset-email" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    value={email}
                    onChange={e => { setEmail(e.target.value); setReqError(''); }}
                    placeholder="you@example.com"
                    className="w-full h-10 pl-9 pr-4 rounded-lg text-sm
                      bg-bg-elevated border border-border-subtle
                      text-text-primary placeholder:text-text-dim
                      focus:outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/10
                      hover:border-border-default transition-all duration-150"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                id="reset-request-btn"
                type="submit"
                disabled={reqLoading}
                className="w-full h-10 rounded-xl text-sm font-semibold
                  bg-accent-blue hover:bg-accent-blue-bright text-white
                  shadow-glow-sm hover:shadow-glow-md
                  transition-all duration-200
                  disabled:opacity-60 disabled:cursor-not-allowed
                  flex items-center justify-center gap-2"
              >
                {reqLoading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending code…</>
                  : 'Send Reset Code'}
              </button>

              <p className="text-center text-xs text-text-muted pt-1">
                Remember your password?{' '}
                <Link to="/login" className="text-accent-blue-bright hover:text-accent-cyan font-medium transition-colors">
                  Sign in
                </Link>
              </p>
            </form>
          )}

          {/* ════════ STEP 2 — OTP + New password ════════ */}
          {step === 'verify' && (
            <form onSubmit={handleVerify} className="p-6 space-y-5">

              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-accent-emerald/15 border border-accent-emerald/30 text-accent-emerald text-[10px] shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                </div>
                <div className="flex-1 h-px bg-accent-emerald/30" />
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-accent-blue text-white text-[10px] font-bold shrink-0">2</div>
                <span className="text-xs text-text-muted font-medium">Verify &amp; set new password</span>
              </div>

              {/* Error banner */}
              {verError && (
                <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-accent-red/8 border border-accent-red/20 animate-slide-up">
                  <AlertTriangle className="w-4 h-4 text-accent-red shrink-0 mt-0.5" />
                  <p className="text-xs text-accent-red leading-relaxed">{verError}</p>
                </div>
              )}

              {/* OTP boxes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-text-muted" />
                    {OTP_LENGTH}-digit verification code
                  </label>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={cooldown > 0 || reqLoading}
                    className="flex items-center gap-1 text-[11px] text-accent-blue-bright hover:text-accent-cyan transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                  </button>
                </div>

                <div
                  className="flex justify-center gap-1.5 sm:gap-2"
                  onPaste={handleOtpPaste}
                >
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => { inputRefs.current[i] = el; }}
                      id={`otp-digit-${i}`}
                      type="text"
                      inputMode="text"
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      className={`
                        w-9 h-11 sm:w-10 sm:h-12 text-center text-base font-mono font-bold rounded-xl border-2
                        bg-bg-elevated text-text-primary caret-accent-blue
                        focus:outline-none focus:ring-2 transition-all duration-150
                        ${verError
                          ? 'border-accent-red/60 bg-accent-red/5 focus:border-accent-red focus:ring-accent-red/20'
                          : digit
                            ? 'border-accent-blue/50 text-accent-blue focus:border-accent-blue focus:ring-accent-blue/20'
                            : 'border-border-subtle hover:border-border-default focus:border-accent-blue/60 focus:ring-accent-blue/20'
                        }
                      `}
                    />
                  ))}
                </div>

                {/* Progress bar */}
                <div className="flex justify-center gap-1 mt-2.5">
                  {otpDigits.map((_, i) => (
                    <div
                      key={i}
                      className={`h-0.5 rounded-full transition-all duration-200
                        ${i < filledCount
                          ? verError ? 'w-4 bg-accent-red' : 'w-4 bg-accent-blue'
                          : 'w-2 bg-border-subtle'
                        }`}
                    />
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border-subtle" />
                <span className="text-[11px] text-text-dim uppercase tracking-widest font-medium">new password</span>
                <div className="flex-1 h-px bg-border-subtle" />
              </div>

              {/* New password */}
              <div>
                <label htmlFor="reset-new-password" className="block text-xs font-medium text-text-secondary mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    id="reset-new-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setVerError(''); }}
                    placeholder="At least 8 characters"
                    className="w-full h-10 pl-9 pr-10 rounded-lg text-sm
                      bg-bg-elevated border border-border-subtle
                      text-text-primary placeholder:text-text-dim
                      focus:outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/10
                      hover:border-border-default transition-all duration-150"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    tabIndex={-1}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Strength indicator */}
                {password && (
                  <div className="flex gap-1 mt-1.5">
                    {[8, 12, 16].map(min => (
                      <div
                        key={min}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300
                          ${password.length >= min
                            ? password.length >= 16 ? 'bg-accent-emerald'
                              : password.length >= 12 ? 'bg-accent-amber'
                              : 'bg-accent-red'
                            : 'bg-border-subtle'
                          }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Confirm new password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    id="reset-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPw}
                    onChange={e => { setConfirmPw(e.target.value); setVerError(''); }}
                    placeholder="Repeat your new password"
                    className={`w-full h-10 pl-9 pr-10 rounded-lg text-sm
                      bg-bg-elevated border text-text-primary placeholder:text-text-dim
                      focus:outline-none focus:ring-2 hover:border-border-default transition-all duration-150
                      ${confirmPw && password !== confirmPw
                        ? 'border-accent-red/50 focus:border-accent-red/70 focus:ring-accent-red/10'
                        : confirmPw && password === confirmPw
                          ? 'border-accent-emerald/50 focus:border-accent-emerald/70 focus:ring-accent-emerald/10'
                          : 'border-border-subtle focus:border-accent-blue/50 focus:ring-accent-blue/10'
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(v => !v)}
                    tabIndex={-1}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPw && password !== confirmPw && (
                  <p className="text-[11px] text-accent-red mt-1">Passwords do not match.</p>
                )}
                {confirmPw && password === confirmPw && (
                  <p className="text-[11px] text-accent-emerald mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Passwords match
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                id="reset-verify-btn"
                type="submit"
                disabled={verLoading || filledCount < OTP_LENGTH || !password || password !== confirmPw}
                className="w-full h-10 rounded-xl text-sm font-semibold
                  bg-accent-blue hover:bg-accent-blue-bright text-white
                  shadow-glow-sm hover:shadow-glow-md
                  transition-all duration-200
                  disabled:opacity-60 disabled:cursor-not-allowed
                  flex items-center justify-center gap-2"
              >
                {verLoading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Resetting…</>
                  : 'Reset Password'}
              </button>

              <p className="text-center text-xs text-text-muted">
                Wrong email?{' '}
                <button
                  type="button"
                  onClick={() => { setStep('request'); setOtpDigits(Array(OTP_LENGTH).fill('')); setVerError(''); }}
                  className="text-accent-blue-bright hover:text-accent-cyan font-medium transition-colors"
                >
                  Go back
                </button>
              </p>
            </form>
          )}

          {/* ════════ STEP 3 — Success ════════ */}
          {step === 'success' && (
            <div className="p-8 flex flex-col items-center text-center gap-5">
              <div className="relative">
                <div className="w-16 h-16 bg-accent-emerald/10 border border-accent-emerald/25 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-accent-emerald" />
                </div>
                <div className="absolute inset-0 rounded-2xl border-2 border-accent-emerald/20 animate-pulse-slow" />
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-text-primary mb-1.5">Password Updated!</h2>
                <p className="text-sm text-text-muted leading-relaxed max-w-xs">
                  Your password has been reset successfully. You can now sign in with your new password.
                </p>
              </div>

              <button
                id="reset-go-login-btn"
                onClick={() => navigate('/login')}
                className="w-full h-10 rounded-xl text-sm font-semibold
                  bg-accent-blue hover:bg-accent-blue-bright text-white
                  shadow-glow-sm hover:shadow-glow-md
                  transition-all duration-200
                  flex items-center justify-center gap-2"
              >
                Sign In Now
              </button>
            </div>
          )}
        </div>

        {/* ── Terms ── */}
        <p className="text-[11px] text-text-dim text-center mt-5 leading-relaxed px-4">
          The OTP expires in <span className="text-text-muted">10 minutes</span>.
          If you didn't request this, you can safely ignore this email.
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
