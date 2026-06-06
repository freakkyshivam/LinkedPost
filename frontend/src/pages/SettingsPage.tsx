import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Linkedin, CheckCircle2, UserCircle, Key, Edit2, Lock,
  ShieldCheck, AlertTriangle, Loader2, Eye, EyeOff,
  RefreshCw, ShieldOff, X, MailCheck,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useNavigate } from 'react-router-dom';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { twoFactorService } from '../services/twoFactorService';

/* ─────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────── */
type TwoFAAction = 'generate-backup' | 'disable-2fa';
type VerifyStep  = 'idle' | 'input' | 'otp-sent' | 'loading' | 'done';

/* ─────────────────────────────────────────────────────────────
   Verification Modal
   Shown before any destructive 2FA action.
   - If user has NO password  → send OTP to email, ask for OTP
   - If user HAS a password   → ask for password directly
───────────────────────────────────────────────────────────── */
interface VerifyModalProps {
  action: TwoFAAction;
  hasPassword: boolean;
  onClose: () => void;
  onSuccess: (newBackupCodes?: string[]) => void;
}

function VerifyModal({ action, hasPassword, onClose, onSuccess }: VerifyModalProps) {
  const [step, setStep]           = useState<VerifyStep>('input');
  const [token, setToken]         = useState('');
  const [otpValue, setOtpValue]   = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [error, setError]         = useState('');
  const [busy, setBusy]           = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0); // seconds remaining
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(id);
  }, [resendCooldown]);

  const actionLabel = action === 'generate-backup' ? 'Generate New Backup Codes' : 'Disable Two-Factor Authentication';

  /* ── Send OTP for passwordless users ── */
  const handleSendOtp = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await twoFactorService.requestDisableOtp();
      if (res.success) {
        setStep('otp-sent');
        setOtpValue('');
        setResendCooldown(30); // start 30-second cooldown
        setTimeout(() => otpInputRef.current?.focus(), 80);
      } else {
        setError(res.message || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not send OTP. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  /* ── OTP input handler — valid chars: A-Z (except I) and digits 2-9 ── */
  // Crockford Base32 alphabet: [A-HJ-Z2-9] (case-insensitive, stored uppercase)
  const OTP_REGEX = /[^A-HJ-Za-hj-z2-9]/g;
  const OTP_LENGTH = 8;

  const handleOtpChange = (val: string) => {
    const cleaned = val.replace(OTP_REGEX, '').toUpperCase().slice(0, OTP_LENGTH);
    setOtpValue(cleaned);
    setError('');
  };

  const handleOtpBeforeInput = (e: React.FormEvent<HTMLInputElement>) => {
    const ie = e as React.CompositionEvent<HTMLInputElement> & { data?: string };
    if (ie.data && !/^[A-HJ-Za-hj-z2-9]$/.test(ie.data)) e.preventDefault();
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(OTP_REGEX, '').toUpperCase().slice(0, OTP_LENGTH);
    setOtpValue(pasted);
    setError('');
  };

  /* ── Submit verification ── */
  const handleSubmit = async () => {
    const verifyType = hasPassword ? 'password' : 'otp';
    const verifyToken = hasPassword ? token : otpValue;

    if (!verifyToken || verifyToken.length < (hasPassword ? 1 : OTP_LENGTH)) {
      setError(hasPassword ? 'Please enter your password.' : `Please enter the full ${OTP_LENGTH}-character OTP.`);
      return;
    }

    setBusy(true);
    setError('');
    try {
      let res: { success: boolean; backup_codes?: string[]; message?: string };

      if (action === 'generate-backup') {
        res = await twoFactorService.generateBackupCodes(verifyType, verifyToken);
      } else {
        res = await twoFactorService.disableTwoFactor(verifyType, verifyToken);
      }

      if (res.success) {
        onSuccess(res.backup_codes);
      } else {
        setError(res.message || (hasPassword ? 'Incorrect password.' : 'Invalid OTP. Please try again.'));
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Verification failed. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  /* ─── Render ─── */
  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-md bg-bg-surface border border-border-subtle rounded-2xl shadow-2xl p-6 animate-slide-up">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-secondary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon + title */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4
            ${action === 'disable-2fa'
              ? 'bg-accent-red/10 border border-accent-red/25'
              : 'bg-accent-blue/10 border border-accent-blue/25'}`}
          >
            {action === 'disable-2fa'
              ? <ShieldOff className="w-7 h-7 text-accent-red" />
              : <RefreshCw className="w-7 h-7 text-accent-blue-bright" />}
          </div>
          <h2 className="font-display text-lg font-bold text-text-primary mb-1">{actionLabel}</h2>
          <p className="text-sm text-text-muted leading-relaxed">
            {hasPassword
              ? 'Enter your account password to confirm this action.'
              : step === 'input'
                ? 'Since you have no password set, we\'ll send a one-time code to your email to confirm.'
                : 'Enter the 8-character code we sent to your email.'}
          </p>
        </div>

        {/* ─ Password flow ─ */}
        {hasPassword && (
          <div className="space-y-4">
            <div className="relative">
              <Input
                type={showPw ? 'text' : 'password'}
                value={token}
                onChange={e => { setToken(e.target.value); setError(''); }}
                onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
                placeholder="Enter your current password"
                error={error}
                className="pr-10"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-2.5 text-text-muted hover:text-text-secondary transition-colors"
                tabIndex={-1}
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Button className="w-full" onClick={handleSubmit} disabled={busy}>
              {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : 'Confirm'}
            </Button>
          </div>
        )}

        {/* ─ OTP flow: send step ─ */}
        {!hasPassword && step === 'input' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-accent-blue/5 border border-accent-blue/15 text-xs text-text-muted">
              <MailCheck className="w-4 h-4 text-accent-blue-bright shrink-0" />
              A verification code will be sent to your registered email address.
            </div>
            <Button className="w-full" onClick={handleSendOtp} disabled={busy}>
              {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : 'Send OTP to Email'}
            </Button>
          </div>
        )}

        {/* ─ OTP flow: enter OTP step ─ */}
        {!hasPassword && step === 'otp-sent' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-accent-emerald/5 border border-accent-emerald/15 text-xs text-text-muted">
              <MailCheck className="w-4 h-4 text-accent-emerald shrink-0" />
              OTP sent! Check your inbox and enter the 8-character code below.
            </div>

            {/* OTP single input */}
            <div>
              <input
                ref={otpInputRef}
                id="modal-otp-input"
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
                  transition-all duration-150 placeholder:text-text-dim placeholder:tracking-normal placeholder:text-base
                  ${error
                    ? 'border-accent-red/60 bg-accent-red/5'
                    : otpValue.length === 8
                      ? 'border-accent-emerald/60 text-accent-cyan'
                      : otpValue.length > 0
                        ? 'border-accent-blue/60 text-accent-cyan'
                        : 'border-border-subtle hover:border-border-default'
                  }`}
              />
              <p className="text-[11px] text-text-dim mt-1.5 text-center">
                Letters A–Z (except I) and digits 2–9 · {otpValue.length}/{OTP_LENGTH} characters
              </p>
            </div>

            {error && (
              <p className="flex items-center justify-center gap-1.5 text-xs text-accent-red">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {error}
              </p>
            )}

            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={busy || otpValue.length < OTP_LENGTH}
            >
              {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : 'Verify & Confirm'}
            </Button>

            <button
              onClick={handleSendOtp}
              disabled={busy || resendCooldown > 0}
              className={`w-full text-xs text-center transition-colors
                ${ resendCooldown > 0
                  ? 'text-text-dim cursor-not-allowed'
                  : 'text-text-muted hover:text-text-secondary cursor-pointer'
                }`}
            >
              {resendCooldown > 0
                ? `Resend available in ${resendCooldown}s`
                : "Didn't receive the code? Resend OTP"}
            </button>
          </div>
        )}

        {/* Shared error for password flow */}
        {hasPassword && error && (
          <p className="flex items-center gap-1.5 text-xs text-accent-red mt-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {error}
          </p>
        )}

        {/* Cancel */}
        <button
          onClick={onClose}
          className="mt-4 w-full text-sm text-text-muted hover:text-text-secondary text-center transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   New-Backup-Codes Display Modal
───────────────────────────────────────────────────────────── */
interface BackupCodesModalProps {
  codes: string[];
  onClose: () => void;
}

function BackupCodesModal({ codes, onClose }: BackupCodesModalProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleDownload = () => {
    const content = [
      'LinkedPost — 2FA Backup Codes',
      '================================',
      'Keep these codes somewhere safe and accessible.',
      'Each code can only be used once.',
      '',
      ...codes.map((c, i) => `${String(i + 1).padStart(2, '0')}. ${c}`),
      '',
      `Generated: ${new Date().toLocaleString()}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'linkedpost-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-md bg-bg-surface border border-border-subtle rounded-2xl shadow-2xl p-6 animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-text-secondary transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-accent-emerald/10 border border-accent-emerald/25 flex items-center justify-center mb-4">
            <Key className="w-7 h-7 text-accent-emerald" />
          </div>
          <h2 className="font-display text-lg font-bold text-text-primary mb-1">New Backup Codes Generated</h2>
          <p className="text-sm text-text-muted">
            Your old codes are now invalid. Save these new codes somewhere safe — they're shown <span className="font-semibold text-accent-amber">only once</span>.
          </p>
        </div>

        <div className="flex items-start gap-3 p-3 rounded-xl bg-accent-amber/5 border border-accent-amber/20 mb-4">
          <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
          <p className="text-xs text-text-muted leading-relaxed">Each code can be used once if you lose access to your authenticator app.</p>
        </div>

        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4 mb-4">
          <div className="grid grid-cols-2 gap-2">
            {codes.map((c, i) => (
              <button
                key={i}
                onClick={() => { navigator.clipboard.writeText(c); setCopied(c); setTimeout(() => setCopied(null), 1800); }}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-bg-overlay border border-border-subtle hover:border-border-default group transition-colors"
                title="Click to copy"
              >
                <code className="text-xs font-mono text-accent-cyan tracking-wider">{c}</code>
                {copied === c
                  ? <CheckCircle2 className="w-3.5 h-3.5 text-accent-emerald shrink-0" />
                  : <Key className="w-3 h-3 text-text-muted opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={handleDownload}>
            Download Codes
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main Settings Page
───────────────────────────────────────────────────────────── */
export function SettingsPage() {
  const { user, redirectToLinkedInConnect, updateSessionUser, refreshSession } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  /* Profile editing */
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName]   = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isSaving, setIsSaving] = useState(false);

  /* 2FA modal state */
  const [activeAction, setActiveAction] = useState<TwoFAAction | null>(null);
  const [newBackupCodes, setNewBackupCodes] = useState<string[] | null>(null);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await api.patch('/api/user/me', { name, avatar });
      updateSessionUser({ name, avatar });
      setIsEditingProfile(false);
      toast('Profile updated successfully', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to update profile'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleVerifySuccess = async (codes?: string[]) => {
    setActiveAction(null);
    if (activeAction === 'generate-backup' && codes && codes.length > 0) {
      setNewBackupCodes(codes);
      toast('New backup codes generated!', 'success');
    } else if (activeAction === 'disable-2fa') {
      await refreshSession();
      toast('Two-factor authentication has been disabled.', 'success');
    }
  };

  const hasPassword = user?.hasPassword ?? false;

  return (
    <div className="max-w-4xl space-y-8 animate-fade-in mx-auto">
      {/* Modals */}
      {activeAction && (
        <VerifyModal
          action={activeAction}
          hasPassword={hasPassword}
          onClose={() => setActiveAction(null)}
          onSuccess={handleVerifySuccess}
        />
      )}
      {newBackupCodes && (
        <BackupCodesModal
          codes={newBackupCodes}
          onClose={() => setNewBackupCodes(null)}
        />
      )}

      <div>
        <h1 className="font-display text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
        <p className="text-sm text-text-muted mt-1">Manage your connected accounts and preferences.</p>
      </div>

      {/* Account Info */}
      <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xs font-semibold text-text-dim uppercase tracking-wider">Profile Info</h2>
          {!isEditingProfile && (
            <Button variant="ghost" size="sm" onClick={() => setIsEditingProfile(true)} className="h-8 px-2">
              <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
            </Button>
          )}
        </div>

        {isEditingProfile ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">Full Name</label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">Avatar URL</label>
              <Input value={avatar} onChange={e => setAvatar(e.target.value)} placeholder="https://example.com/avatar.png" />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Button size="sm" onClick={handleSaveProfile} isLoading={isSaving}>Save Changes</Button>
              <Button size="sm" variant="ghost" onClick={() => setIsEditingProfile(false)} disabled={isSaving}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-bg-overlay border border-border-subtle flex items-center justify-center overflow-hidden shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={user?.name || 'User'} className="w-full h-full object-cover" />
              ) : (
                <UserCircle className="w-8 h-8 text-text-muted" />
              )}
            </div>
            <div>
              <p className="text-lg font-bold text-text-primary">{user?.name}</p>
              <p className="text-sm text-text-muted mt-0.5">{user?.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* API Keys Shortcut */}
      <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-accent-amber/10 rounded-xl flex items-center justify-center shrink-0">
              <Key className="w-5 h-5 text-accent-amber" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary mb-1">API Integrations</h2>
              <p className="text-sm text-text-muted max-w-lg">
                Manage your AI provider keys (OpenAI, Gemini, Claude) that power your automated post generation.
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard/keys')} className="shrink-0">
            Manage Keys
          </Button>
        </div>
      </div>

      {/* LinkedIn Connection */}
      <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#0A66C2]/10 rounded-xl flex items-center justify-center shrink-0 border border-[#0A66C2]/20">
              <Linkedin className="w-6 h-6 text-[#0A66C2]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary mb-1">LinkedIn Integration</h2>
              <p className="text-sm text-text-muted max-w-xl">
                Connect your LinkedIn account to allow LinkedPost to automatically publish content on your behalf.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-2.5 h-2.5 rounded-full ${user?.isLinkedInConnected ? 'bg-accent-emerald shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-text-dim'}`} />
            <span className="text-sm font-medium text-text-secondary">
              {user?.isLinkedInConnected ? 'Connected to LinkedIn' : 'Not Connected'}
            </span>
          </div>

          {!user?.isLinkedInConnected ? (
            <Button onClick={redirectToLinkedInConnect} className="bg-[#0A66C2] hover:bg-[#004182] text-white transition-colors border-none shadow-sm hover:shadow-md">
              Connect Account
            </Button>
          ) : (
            <div className="text-sm font-medium text-accent-emerald flex items-center gap-1.5 bg-accent-emerald/10 px-3 py-1.5 rounded-full border border-accent-emerald/20">
              <CheckCircle2 className="w-4 h-4" /> Active
            </div>
          )}
        </div>
      </div>

      {/* Security Section */}
      <div>
        <h2 className="text-xs font-semibold text-text-dim uppercase tracking-wider mb-3">Security</h2>
        <div className="space-y-3">

          {/* Password card — "Set Password" if no password, "Update Password" if they have one */}
          <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-accent-blue/10 rounded-xl flex items-center justify-center shrink-0 border border-accent-blue/15">
                  <Lock className="w-5 h-5 text-accent-blue-bright" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-text-primary mb-1">
                    {hasPassword ? 'Password' : 'Set Password'}
                  </h2>
                  <p className="text-sm text-text-muted max-w-lg">
                    {hasPassword
                      ? 'Update your account password for email-based sign-in.'
                      : 'You haven\'t set a password yet. Add one to enable email-based sign-in.'}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate('/dashboard/settings/set-password')}
                className="shrink-0"
              >
                {hasPassword ? 'Update Password' : 'Set Password'}
              </Button>
            </div>
          </div>

          {/* Two-Factor Auth */}
          {!user?.twoFactorEnabled ? (
            /* 2FA not set up yet → show setup prompt */
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-accent-emerald/10 rounded-xl flex items-center justify-center shrink-0 border border-accent-emerald/15">
                    <ShieldCheck className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-text-primary mb-1">Two-Factor Authentication</h2>
                    <p className="text-sm text-text-muted max-w-lg">
                      Add an extra layer of security with a TOTP authenticator app like Google Authenticator or Authy.
                    </p>
                  </div>
                </div>
                <Button variant="outline" onClick={() => navigate('/dashboard/settings/2fa-setup')} className="shrink-0">
                  Set Up 2FA
                </Button>
              </div>
            </div>
          ) : (
            /* 2FA is enabled → show manage options */
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
              {/* Header row */}
              <div className="flex items-start gap-4 mb-5">
                <div className="w-12 h-12 bg-accent-emerald/10 rounded-xl flex items-center justify-center shrink-0 border border-accent-emerald/15">
                  <ShieldCheck className="w-5 h-5 text-accent-emerald" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-base font-semibold text-text-primary">Two-Factor Authentication</h2>
                    <span className="text-xs font-semibold text-accent-emerald bg-accent-emerald/10 border border-accent-emerald/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Enabled
                    </span>
                  </div>
                  <p className="text-sm text-text-muted max-w-lg">
                    Your account is protected with two-factor authentication. You can generate fresh backup codes or disable 2FA below.
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-5 border-t border-border-subtle flex items-center gap-3 flex-wrap">
                {/* Generate new backup codes */}
                <button
                  id="generate-backup-codes-btn"
                  onClick={() => setActiveAction('generate-backup')}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-accent-blue/5 border border-accent-blue/20
                    hover:bg-accent-blue/10 hover:border-accent-blue/35 text-accent-blue-bright text-sm font-medium
                    transition-all duration-200 group"
                >
                  <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                  Generate New Backup Codes
                </button>

                {/* Disable 2FA */}
                <button
                  id="disable-2fa-btn"
                  onClick={() => setActiveAction('disable-2fa')}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-accent-red/5 border border-accent-red/20
                    hover:bg-accent-red/10 hover:border-accent-red/35 text-accent-red text-sm font-medium
                    transition-all duration-200"
                >
                  <ShieldOff className="w-4 h-4" />
                  Disable Two-Factor Auth
                </button>
              </div>

              {/* Note about verification requirement */}
              <p className="text-[11px] text-text-dim mt-3 flex items-center gap-1.5">
                <Lock className="w-3 h-3 shrink-0" />
                {hasPassword
                  ? 'You\'ll be asked to confirm with your password before making changes.'
                  : 'Since you have no password, a one-time code will be sent to your email for verification.'}
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
