import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, Loader2, ArrowLeft, Key, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { twoFactorService } from '../services/two-factor.service';
import { useAuth } from '../../../context/AuthContext';
import { extractErrorMessage } from '../../../lib/api';

type Mode = 'totp' | 'backup';

export function TwoFactorVerifyPage() {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const [mode, setMode]               = useState<Mode>('totp');

  /* ── TOTP state ── */
  const [code, setCode]               = useState(['', '', '', '', '', '']);
  const [totpError, setTotpError]     = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  /* ── Backup-code state ── */
  const [backupCode, setBackupCode]   = useState('');
  const [backupError, setBackupError] = useState('');
  const [isBackupVerifying, setIsBackupVerifying] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);

  /* Auto-focus backup input when switching modes */
  useEffect(() => {
    if (mode === 'backup') {
      setTimeout(() => backupInputRef.current?.focus(), 80);
    } else {
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    }
  }, [mode]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setTotpError('');
    setBackupError('');
    setCode(['', '', '', '', '', '']);
    setBackupCode('');
  };

  /* ────────────────────────────────────────────
     TOTP handlers
  ──────────────────────────────────────────── */
  const handleCodeChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    setTotpError('');
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = Array(6).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setCode(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleTotpVerify = async () => {
    const otp = code.join('');
    if (otp.length < 6) { setTotpError('Please enter the full 6-digit code.'); return; }
    setIsVerifying(true);
    try {
      const res = await twoFactorService.verifyTwoFactorLogin(mode, otp);
      
      if (res.success) {
        console.log("Redirected to dashboard .....");
         await refreshSession();
        navigate('/dashboard');
      }else if(res.hasActiveSession){
        navigate('/auth/active-session')
      } else {
        setTotpError('Invalid or expired code. Please try again.');
        setCode(['', '', '', '', '', '']);
        setTimeout(() => inputRefs.current[0]?.focus(), 50);
      }
    } catch (err) {
      setTotpError(extractErrorMessage(err, 'Verification failed. Please try again.'));
      setCode(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } finally {
      setIsVerifying(false);
    }
  };

  /* ────────────────────────────────────────────
     Backup-code handler
  ──────────────────────────────────────────── */
  const handleBackupVerify = async () => {
    const trimmed = backupCode.trim();
    if (!trimmed) { setBackupError('Please enter your backup code.'); return; }
    setIsBackupVerifying(true);
    try {
       const res = await twoFactorService.verifyTwoFactorLogin(mode, trimmed);

      if (res.success) {
         console.log("Redirected to dashboard .....");
          await refreshSession();
        navigate('/dashboard');
      } else if(res.hasActiveSession){
        navigate('/auth/active-session')
      }
      else{
      setBackupError('Invalid backup code. Please double-check and try again.');
      }
    } catch (err) {
      setBackupError(extractErrorMessage(err, 'Verification failed. Please try again.'));
    } finally {
      setIsBackupVerifying(false);
    }
  };

  const filledCount   = code.filter(Boolean).length;
  const hasBackupCode = backupCode.trim().length > 0;

  /* ══════════════════════════════════════════════
     Render
  ══════════════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-glow-blue pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[300px] h-[300px] bg-glow-cyan pointer-events-none" />

      <div className="relative w-full max-w-md animate-fade-in">

        {/* Back to login */}
        <button
          onClick={() => navigate('/login')}
          className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to login
        </button>

        {/* Card */}
        <div className="bg-bg-surface border border-border-subtle rounded-2xl p-8 sm:p-10 shadow-card">

          {/* ── Header (shared) ── */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative mb-5">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors duration-300
                ${mode === 'totp'
                  ? 'bg-accent-emerald/10 border border-accent-emerald/25'
                  : 'bg-accent-amber/10 border border-accent-amber/25'}`}
              >
                {mode === 'totp'
                  ? <ShieldCheck className="w-8 h-8 text-accent-emerald" />
                  : <Key className="w-8 h-8 text-accent-amber" />}
              </div>
              <div className={`absolute inset-0 rounded-2xl border-2 animate-pulse-slow transition-colors duration-300
                ${mode === 'totp' ? 'border-accent-emerald/20' : 'border-accent-amber/20'}`}
              />
            </div>

            <h1 className="font-display text-2xl font-bold text-text-primary tracking-tight mb-2">
              {mode === 'totp' ? 'Two-Factor Verification' : 'Use Backup Code'}
            </h1>
            <p className="text-sm text-text-muted leading-relaxed max-w-xs">
              {mode === 'totp'
                ? <>Open your authenticator app and enter the 6-digit code for <span className="text-text-secondary font-medium">LinkedPost</span>.</>
                : 'Enter one of the backup codes you saved when you set up two-factor authentication.'}
            </p>
          </div>

          {/* ══════ TOTP mode ══════ */}
          {mode === 'totp' && (
            <>
              {/* OTP boxes */}
              <div className="flex justify-center gap-2.5 mb-4" onPaste={handlePaste}>
                {code.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { inputRefs.current[i] = el; }}
                    id={`verify-digit-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    autoFocus={i === 0}
                    onChange={e => handleCodeChange(i, e.target.value)}
                    onKeyDown={e => handleKeyDown(i, e)}
                    className={`
                      w-12 h-14 text-center text-xl font-mono font-bold rounded-xl border-2
                      bg-bg-elevated text-text-primary caret-accent-blue
                      focus:outline-none focus:ring-2 transition-all duration-150
                      ${totpError
                        ? 'border-accent-red/60 bg-accent-red/5 focus:border-accent-red focus:ring-accent-red/20'
                        : digit
                          ? 'border-accent-emerald/50 text-accent-emerald focus:border-accent-emerald focus:ring-accent-emerald/20'
                          : 'border-border-subtle hover:border-border-default focus:border-accent-blue/60 focus:ring-accent-blue/20'
                      }
                    `}
                  />
                ))}
              </div>

              {/* Progress dots */}
              <div className="flex justify-center gap-1.5 mb-5">
                {code.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 rounded-full transition-all duration-200
                      ${i < filledCount
                        ? totpError ? 'w-4 bg-accent-red' : 'w-4 bg-accent-emerald'
                        : 'w-1.5 bg-border-subtle'
                      }`}
                  />
                ))}
              </div>

              {/* Error */}
              {totpError && (
                <div className="flex items-center justify-center gap-1.5 text-xs text-accent-red mb-4 animate-slide-up">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {totpError}
                </div>
              )}

              {/* Verify button */}
              <Button
                id="verify-2fa-submit"
                className="w-full h-11"
                onClick={handleTotpVerify}
                disabled={filledCount < 6 || isVerifying}
              >
                {isVerifying
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</>
                  : 'Verify & Sign In'}
              </Button>

              {/* Switch to backup */}
              <div className="flex items-center gap-3 mt-5">
                <div className="flex-1 h-px bg-border-subtle" />
                <span className="text-[11px] text-text-dim uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-border-subtle" />
              </div>
              <button
                id="use-backup-code"
                onClick={() => switchMode('backup')}
                className="w-full text-center text-sm text-text-muted hover:text-text-secondary transition-colors mt-4"
              >
                Use a backup code instead
              </button>
            </>
          )}

          {/* ══════ Backup-code mode ══════ */}
          {mode === 'backup' && (
            <>
              {/* Backup code input */}
              <div className="mb-5">
                <label className="block text-xs font-medium text-text-secondary mb-2">
                  Backup Code
                </label>
                <input
                  ref={backupInputRef}
                  id="backup-code-input"
                  type="text"
                  spellCheck={false}
                  autoComplete="off"
                  placeholder="e.g. abc12-def34"
                  value={backupCode}
                  onChange={e => { setBackupCode(e.target.value); setBackupError(''); }}
                  onKeyDown={e => { if (e.key === 'Enter' && hasBackupCode) handleBackupVerify(); }}
                  className={`h-12 w-full rounded-xl border-2 px-4 text-sm font-mono text-text-primary
                    bg-bg-elevated placeholder:text-text-muted
                    focus:outline-none focus:ring-2 transition-all duration-150
                    ${backupError
                      ? 'border-accent-red/60 bg-accent-red/5 focus:border-accent-red focus:ring-accent-red/20'
                      : 'border-border-subtle hover:border-border-default focus:border-accent-amber/50 focus:ring-accent-amber/20'
                    }`}
                />
                {backupError && (
                  <div className="flex items-center gap-1.5 text-xs text-accent-red mt-2 animate-slide-up">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {backupError}
                  </div>
                )}
                <p className="text-[11px] text-text-muted mt-2 leading-relaxed">
                  Each backup code can only be used once. You were given these codes when you enabled 2FA.
                </p>
              </div>

              {/* Verify backup button */}
              <Button
                id="verify-backup-submit"
                className="w-full h-11"
                onClick={handleBackupVerify}
                disabled={!hasBackupCode || isBackupVerifying}
              >
                {isBackupVerifying
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</>
                  : 'Verify & Sign In'}
              </Button>

              {/* Switch back to TOTP */}
              <div className="flex items-center gap-3 mt-5">
                <div className="flex-1 h-px bg-border-subtle" />
                <span className="text-[11px] text-text-dim uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-border-subtle" />
              </div>
              <button
                id="use-authenticator-instead"
                onClick={() => switchMode('totp')}
                className="w-full flex items-center justify-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors mt-4"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Use authenticator app instead
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-text-dim mt-6 leading-relaxed">
          {mode === 'totp'
            ? 'The code refreshes every 30 seconds. Make sure your device clock is synced.'
            : 'Lost all your backup codes? Contact support to regain access.'}
        </p>
      </div>
    </div>
  );
}
