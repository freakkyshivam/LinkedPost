import { useState, useRef, useEffect } from 'react';
import {
  ShieldOff, RefreshCw, EyeOff, Eye, Loader2,
  MailCheck, AlertTriangle, Key, X, CheckCircle2, Lock,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { twoFactorService } from '../../auth/services/two-factor.service';
import { extractErrorMessage } from '../../../lib/api';

type TwoFAAction = 'generate-backup' | 'disable-2fa';
type VerifyStep  = 'idle' | 'input' | 'otp-sent' | 'loading' | 'done';

interface VerifyModalProps {
  action: TwoFAAction;
  hasPassword: boolean;
  onClose: () => void;
  onSuccess: (newBackupCodes?: string[]) => void;
}

export function VerifyModal({ action, hasPassword, onClose, onSuccess }: VerifyModalProps) {
  const [step, setStep]           = useState<VerifyStep>('input');
  const [token, setToken]         = useState('');
  const [otpValue, setOtpValue]   = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [error, setError]         = useState('');
  const [busy, setBusy]           = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(id);
  }, [resendCooldown]);

  const actionLabel = action === 'generate-backup' ? 'Generate New Backup Codes' : 'Disable Two-Factor Authentication';

  const handleSendOtp = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await twoFactorService.requestDisableOtp();
      if (res.success) {
        setStep('otp-sent');
        setOtpValue('');
        setResendCooldown(30);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-md bg-bg-surface border border-border-subtle rounded-2xl shadow-2xl p-6 animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-secondary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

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

        {!hasPassword && step === 'otp-sent' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-accent-emerald/5 border border-accent-emerald/15 text-xs text-text-muted">
              <MailCheck className="w-4 h-4 text-accent-emerald shrink-0" />
              OTP sent! Check your inbox and enter the 8-character code below.
            </div>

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

        {hasPassword && error && (
          <p className="flex items-center gap-1.5 text-xs text-accent-red mt-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {error}
          </p>
        )}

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

interface BackupCodesModalProps {
  codes: string[];
  onClose: () => void;
}

export function BackupCodesModal({ codes, onClose }: BackupCodesModalProps) {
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
