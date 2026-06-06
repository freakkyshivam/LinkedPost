import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Lock, Eye, EyeOff, CheckCircle2, Shield,
  MailCheck, AlertTriangle, Loader2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/user.service';
import { extractErrorMessage } from '../services/api';

/* ─────────────────────────────────────────────────────────────
   Password strength helpers
───────────────────────────────────────────────────────────── */
type PasswordStrength = 'weak' | 'fair' | 'strong' | 'very-strong';

function getPasswordStrength(password: string): PasswordStrength {
  if (password.length === 0) return 'weak';
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return 'weak';
  if (score === 2) return 'fair';
  if (score === 3) return 'strong';
  return 'very-strong';
}

const strengthConfig: Record<PasswordStrength, { label: string; color: string; bars: number }> = {
  weak: { label: 'Weak', color: 'bg-accent-red', bars: 1 },
  fair: { label: 'Fair', color: 'bg-accent-amber', bars: 2 },
  strong: { label: 'Strong', color: 'bg-accent-emerald', bars: 3 },
  'very-strong': { label: 'Very Strong', color: 'bg-accent-cyan', bars: 4 },
};

const requirements = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

/* ─────────────────────────────────────────────────────────────
   OTP constants — Crockford Base32: A-Z (except I), digits 2-9
───────────────────────────────────────────────────────────── */
const OTP_REGEX = /[^A-HJ-Za-hj-z2-9]/g;
const OTP_LENGTH = 8;

/* ─────────────────────────────────────────────────────────────
   Password field with show/hide toggle
───────────────────────────────────────────────────────────── */
function PasswordField({
  label, id, value, onChange, placeholder, error, autoFocus,
}: {
  label: string; id: string; value: string;
  onChange: (v: string) => void; placeholder: string;
  error?: string; autoFocus?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-text-secondary mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          error={error}
          className="pr-10"
          autoFocus={autoFocus}
        />
        <button
          type="button"
          onClick={() => setShow(v => !v)}
          className="absolute right-3 top-2.5 text-text-muted hover:text-text-secondary transition-colors"
          tabIndex={-1}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main page
───────────────────────────────────────────────────────────── */
export function SetPasswordPage() {
  const navigate = useNavigate();
  const { user, refreshSession } = useAuth();
  const hasPassword = user?.hasPassword ?? false;

  /* ── Shared state ── */
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');

  /* ── Update-password flow (hasPassword = true) ── */
  const [currentPassword, setCurrentPassword] = useState('');

  /* ── Set-password OTP flow (hasPassword = false) ── */
  type OtpStep = 'idle' | 'sending' | 'otp-sent';
  const [otpStep, setOtpStep] = useState<OtpStep>('idle');
  const [otpValue, setOtpValue] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const otpRef = useRef<HTMLInputElement | null>(null);

  // countdown tick
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setTimeout(() => setResendTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [resendTimer]);

  /* ── OTP input helpers ── */
  const handleOtpChange = (val: string) => {
    setOtpValue(val.replace(OTP_REGEX, '').toUpperCase().slice(0, OTP_LENGTH));
    setApiError('');
  };
  const handleOtpBeforeInput = (e: React.FormEvent<HTMLInputElement>) => {
    const ie = e as React.CompositionEvent<HTMLInputElement> & { data?: string };
    if (ie.data && !/^[A-HJ-Za-hj-z2-9]$/.test(ie.data)) e.preventDefault();
  };
  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    setOtpValue(
      e.clipboardData.getData('text').replace(OTP_REGEX, '').toUpperCase().slice(0, OTP_LENGTH)
    );
    setApiError('');
  };

  /* ── Send OTP ── */
  const handleSendOtp = async () => {
    setOtpStep('sending');
    setApiError('');
    try {
      const res = await userService.requestSetPasswordOtp();
      if (res.success) {
        setOtpStep('otp-sent');
        setOtpValue('');
        setResendTimer(30);
        setTimeout(() => otpRef.current?.focus(), 80);
      } else {
        setApiError(res.msg || 'Failed to send OTP. Please try again.');
        setOtpStep('idle');
      }
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Could not send OTP. Please try again.'));
      setOtpStep('idle');
    }
  };

  /* ── Validate new + confirm passwords ── */
  const validatePasswords = () => {
    const e: Record<string, string> = {};
    if (newPassword.length < 8)
      e.newPassword = 'Password must be at least 8 characters.';
    if (confirmPassword !== newPassword)
      e.confirmPassword = 'Passwords do not match.';
    return e;
  };

  /* ── Submit: set-password (OTP flow) ── */
  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePasswords();
    if (Object.keys(validation).length) { setErrors(validation); return; }
    if (otpValue.length < OTP_LENGTH) {
      setApiError(`Please enter the full ${OTP_LENGTH}-character OTP.`);
      return;
    }
    setErrors({});
    setApiError('');
    setIsSaving(true);
    try {
      const res = await userService.setPassword(otpValue, newPassword);
      if (res.success) {
        setSuccess(true);
        await refreshSession();
        setNewPassword('');
        setConfirmPassword('');
        setOtpValue('');
        setOtpStep('idle');
      } else {
        setApiError(res.msg || 'Failed to set password. Please try again.');
      }
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Submit: update-password (current password flow) ── */
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const e2: Record<string, string> = {};
    if (!currentPassword) e2.currentPassword = 'Current password is required.';
    const newErrs = { ...e2, ...validatePasswords() };
    if (newPassword === currentPassword && newPassword.length > 0)
      newErrs.newPassword = 'New password must differ from the current one.';
    if (Object.keys(newErrs).length) { setErrors(newErrs); return; }
    setErrors({});
    setApiError('');
    setIsSaving(true);
    try {
      const res = await userService.updatePassword(currentPassword, newPassword);
      if (res.success) {
        setSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setApiError(res.msg || 'Failed to update password. Please try again.');
      }
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  const strength = getPasswordStrength(newPassword);
  const strengthCfg = strengthConfig[strength];

  return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-6">

      {/* Header */}
      <div>
        <button
          onClick={() => navigate('/dashboard/settings')}
          className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Settings
        </button>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center">
            <Lock className="w-5 h-5 text-accent-blue-bright" />
          </div>
          <h1 className="font-display text-2xl font-bold text-text-primary tracking-tight">
            {hasPassword ? 'Update Password' : 'Set Password'}
          </h1>
        </div>
        <p className="text-sm text-text-muted ml-[52px]">
          {hasPassword
            ? 'Update your account password. You\'ll need to enter your current password to confirm.'
            : 'Set a password to enable email-based sign-in. We\'ll verify your identity with a one-time code.'}
        </p>
      </div>

      {/* Success banner */}
      {success && (
        <div className="flex items-center gap-3 bg-accent-emerald/10 border border-accent-emerald/25 rounded-xl px-4 py-3 animate-slide-up">
          <CheckCircle2 className="w-5 h-5 text-accent-emerald shrink-0" />
          <p className="text-sm font-medium text-accent-emerald">
            {hasPassword ? 'Password updated successfully!' : 'Password set successfully!'}
          </p>
        </div>
      )}

      {/* ════════════════════════════════════════════
          CASE A: user has NO password → OTP flow
      ════════════════════════════════════════════ */}
      {!hasPassword && (
        <form
          onSubmit={handleSetPassword}
          className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm space-y-5"
        >

          {/* Step indicator */}
          <div className="flex items-center gap-3 mb-1">
            <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold border-2 transition-all
              ${otpStep === 'otp-sent' ? 'bg-accent-emerald border-accent-emerald text-white' : 'bg-accent-blue border-accent-blue text-white'}`}>
              1
            </div>
            <span className="text-xs font-medium text-text-secondary">Verify your identity via email OTP</span>
            <div className="h-px flex-1 bg-border-subtle" />
            <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold border-2 transition-all
              ${otpStep === 'otp-sent' ? 'bg-accent-blue border-accent-blue text-white shadow-glow-sm' : 'bg-bg-elevated border-border-subtle text-text-muted'}`}>
              2
            </div>
            <span className="text-xs font-medium text-text-secondary">Set your password</span>
          </div>

          <div className="h-px bg-border-subtle" />

          {/* OTP section */}
          {otpStep === 'idle' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-accent-blue/5 border border-accent-blue/15 text-xs text-text-muted">
                <MailCheck className="w-4 h-4 text-accent-blue-bright shrink-0" />
                We'll send an 8-character verification code to your registered email address.
              </div>
              <Button
                type="button"
                className="w-full"
                onClick={handleSendOtp}
                disabled={otpStep !== 'idle'}
              >
                {otpStep === 'sending'
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                  : 'Send Verification Code'}
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-accent-emerald/5 border border-accent-emerald/15 text-xs text-text-muted">
                <MailCheck className="w-4 h-4 text-accent-emerald shrink-0" />
                Code sent! Check your inbox and enter the 8-character code below.
              </div>
              <div>
                <label htmlFor="otp-input" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Verification Code
                </label>
                <input
                  ref={otpRef}
                  id="otp-input"
                  type="text"
                  autoComplete="one-time-code"
                  maxLength={8}
                  value={otpValue}
                  onChange={e => handleOtpChange(e.target.value)}
                  onBeforeInput={handleOtpBeforeInput}
                  onPaste={handleOtpPaste}
                  placeholder="e.g. A3B7C2D8"
                  className={`w-full text-center text-2xl font-mono font-bold tracking-[0.35em] uppercase
                    rounded-xl border-2 px-4 py-3
                    bg-bg-elevated text-text-primary caret-accent-blue
                    focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20
                    transition-all duration-150
                    placeholder:text-text-dim placeholder:tracking-normal placeholder:text-base
                    ${otpValue.length === OTP_LENGTH
                      ? 'border-accent-emerald/60 text-accent-cyan'
                      : otpValue.length > 0
                        ? 'border-accent-blue/60 text-accent-cyan'
                        : 'border-border-subtle hover:border-border-default'
                    }`}
                />
                <p className="text-[11px] text-text-dim mt-1.5 text-center">
                  Letters A–Z (except I) and digits 2–9 · {otpValue.length}/{OTP_LENGTH}
                </p>
              </div>
              {/* Resend button */}
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={otpStep === 'sending' || resendTimer > 0}
                className={`w-full text-xs text-center transition-colors pt-1
                  ${resendTimer > 0 || otpStep === 'sending'
                    ? 'text-text-dim cursor-not-allowed'
                    : 'text-text-muted hover:text-text-secondary cursor-pointer'}`}
              >
                {resendTimer > 0
                  ? `Resend available in ${resendTimer}s`
                  : otpStep === 'sending'
                    ? 'Sending…'
                    : "Didn't receive the code? Resend"}
              </button>
            </div>
          )}

          {/* Password fields — only shown after OTP is sent */}
          {otpStep === 'otp-sent' && (
            <>
              <div className="h-px bg-border-subtle" />

              <PasswordField
                id="new-password"
                label="New Password"
                value={newPassword}
                onChange={v => { setNewPassword(v); setErrors(p => ({ ...p, newPassword: '' })); }}
                placeholder="Create a strong password"
                error={errors.newPassword}
                autoFocus={false}
              />

              {/* Strength meter */}
              {newPassword.length > 0 && (
                <div className="space-y-2 -mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-text-muted">Password strength</span>
                    <span className={`text-xs font-semibold
                      ${strength === 'weak' ? 'text-accent-red' : strength === 'fair' ? 'text-accent-amber' : 'text-accent-emerald'}`}>
                      {strengthCfg.label}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(bar => (
                      <div
                        key={bar}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300
                          ${bar <= strengthCfg.bars ? strengthCfg.color : 'bg-border-subtle'}`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1 pt-0.5">
                    {requirements.map(req => {
                      const met = req.test(newPassword);
                      return (
                        <div key={req.label} className="flex items-center gap-1.5">
                          <div className={`w-1.5 h-1.5 rounded-full transition-colors ${met ? 'bg-accent-emerald' : 'bg-border-strong'}`} />
                          <span className={`text-[11px] transition-colors ${met ? 'text-accent-emerald' : 'text-text-muted'}`}>
                            {req.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <PasswordField
                id="confirm-password"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={v => { setConfirmPassword(v); setErrors(p => ({ ...p, confirmPassword: '' })); }}
                placeholder="Re-enter your new password"
                error={errors.confirmPassword}
              />
              {confirmPassword.length > 0 && confirmPassword === newPassword && !errors.confirmPassword && (
                <p className="text-xs text-accent-emerald flex items-center gap-1 -mt-2">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
                </p>
              )}
            </>
          )}

          {/* API error */}
          {apiError && (
            <p className="flex items-center gap-1.5 text-xs text-accent-red">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {apiError}
            </p>
          )}

          {/* Submit */}
          {otpStep === 'otp-sent' && (
            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <Shield className="w-3.5 h-3.5" />
                Changes take effect immediately
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/dashboard/settings')}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={isSaving}
                  disabled={isSaving || otpValue.length < OTP_LENGTH}
                >
                  {isSaving ? 'Setting…' : 'Set Password'}
                </Button>
              </div>
            </div>
          )}
        </form>
      )}

      {/* ════════════════════════════════════════════
          CASE B: user HAS a password → current-password flow
      ════════════════════════════════════════════ */}
      {hasPassword && (
        <form
          onSubmit={handleUpdatePassword}
          className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm space-y-5"
        >
          <PasswordField
            id="current-password"
            label="Current Password"
            value={currentPassword}
            onChange={v => { setCurrentPassword(v); setErrors(p => ({ ...p, currentPassword: '' })); }}
            placeholder="Enter your current password"
            error={errors.currentPassword}
            autoFocus
          />

          <div className="h-px bg-border-subtle" />

          <PasswordField
            id="new-password"
            label="New Password"
            value={newPassword}
            onChange={v => { setNewPassword(v); setErrors(p => ({ ...p, newPassword: '' })); }}
            placeholder="Create a strong password"
            error={errors.newPassword}
          />

          {/* Strength meter */}
          {newPassword.length > 0 && (
            <div className="space-y-2 -mt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Password strength</span>
                <span className={`text-xs font-semibold
                  ${strength === 'weak' ? 'text-accent-red' : strength === 'fair' ? 'text-accent-amber' : 'text-accent-emerald'}`}>
                  {strengthCfg.label}
                </span>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(bar => (
                  <div
                    key={bar}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300
                      ${bar <= strengthCfg.bars ? strengthCfg.color : 'bg-border-subtle'}`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1 pt-0.5">
                {requirements.map(req => {
                  const met = req.test(newPassword);
                  return (
                    <div key={req.label} className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full transition-colors ${met ? 'bg-accent-emerald' : 'bg-border-strong'}`} />
                      <span className={`text-[11px] transition-colors ${met ? 'text-accent-emerald' : 'text-text-muted'}`}>
                        {req.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <PasswordField
            id="confirm-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={v => { setConfirmPassword(v); setErrors(p => ({ ...p, confirmPassword: '' })); }}
            placeholder="Re-enter your new password"
            error={errors.confirmPassword}
          />
          {confirmPassword.length > 0 && confirmPassword === newPassword && !errors.confirmPassword && (
            <p className="text-xs text-accent-emerald flex items-center gap-1 -mt-2">
              <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
            </p>
          )}

          {/* API error */}
          {apiError && (
            <p className="flex items-center gap-1.5 text-xs text-accent-red">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {apiError}
            </p>
          )}

          {/* Submit */}
          <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <Shield className="w-3.5 h-3.5" />
              Changes take effect immediately
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/dashboard/settings')}>
                Cancel
              </Button>
              <Button type="submit" size="sm" isLoading={isSaving}>
                {isSaving ? 'Updating…' : 'Update Password'}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Security tip */}
      <div className="bg-accent-amber/5 border border-accent-amber/15 rounded-xl p-4 flex items-start gap-3">
        <div className="w-8 h-8 bg-accent-amber/10 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
          <Shield className="w-4 h-4 text-accent-amber" />
        </div>
        <div>
          <p className="text-sm font-medium text-text-primary mb-1">Security Tip</p>
          <p className="text-xs text-text-muted leading-relaxed">
            Never reuse passwords across different sites. Consider using a password manager to generate
            and store strong, unique passwords for every account.
          </p>
        </div>
      </div>
    </div>
  );
}
