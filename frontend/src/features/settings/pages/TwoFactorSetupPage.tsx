import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ShieldCheck, Smartphone, Copy, CheckCircle2,
  RefreshCw, ChevronRight, AlertTriangle, Loader2, Download, Key,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { twoFactorService } from '../../auth/services/two-factor.service';
import { extractErrorMessage } from '../../../lib/api';

type Step = 'intro' | 'scan' | 'verify' | 'done';

const STEPS: { id: Step; label: string }[] = [
  { id: 'intro',  label: 'Overview' },
  { id: 'scan',   label: 'Scan QR'  },
  { id: 'verify', label: 'Verify'   },
  { id: 'done',   label: 'Complete' },
];

const STEP_INDEX: Record<Step, number> = { intro: 0, scan: 1, verify: 2, done: 3 };

const APPS = [
  { name: 'Google Authenticator', icon: '🔐' },
  { name: 'Authy',                icon: '🛡️' },
  { name: 'Microsoft Authenticator', icon: '🔷' },
  { name: '1Password',            icon: '🔑' },
];

export function TwoFactorSetupPage() {
  const navigate = useNavigate();

  const [step, setStep]               = useState<Step>('intro');
  const [code, setCode]               = useState(['', '', '', '', '', '']);
  const [codeError, setCodeError]     = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [copied, setCopied]           = useState(false);
  // FIX: start qrError as false and only set it when src is actually a non-empty URL that fails
  const [qrError, setQrError]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [qrCodeUrl, setQrCodeUrl]     = useState('');
  // FIX: secret state was never populated — now set alongside qrCodeUrl
  const [secret, setSecret]           = useState('');
  const [setupError, setSetupError]   = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [copiedCode, setCopiedCode]   = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  /* ── Step 1: call API to get QR + secret ── */
  const handleSetup = async () => {
    setLoading(true);
    setSetupError('');
    try {
      const data = await twoFactorService.twoFactorSetupPage();
      if (data.success) {
        setQrCodeUrl(data.qrCodeUrl);
        // FIX: populate the secret so the manual-key row is never blank
        setSecret(data.secret ?? '');
        // FIX: reset qrError each time we fetch a fresh URL
        setQrError(false);
        setStep('scan');
      } else {
        setSetupError('Failed to start 2FA setup. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setSetupError(extractErrorMessage(err, 'An error occurred. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  /* ── Copy secret to clipboard ── */
  const handleCopySecret = () => {
    if (!secret) return;
    navigator.clipboard.writeText(secret).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  /* ── OTP digit input handlers ── */
  const handleCodeChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);
    setCodeError('');
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newCode = [...code];
    for (let i = 0; i < pasted.length; i++) newCode[i] = pasted[i];
    setCode(newCode);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  /* ── Step 3: verify TOTP token ── */
  const handleVerify = async () => {
    const otp = code.join('');
    if (otp.length < 6) { setCodeError('Please enter the full 6-digit code.'); return; }
    setIsVerifying(true);
    try {
      const res = await twoFactorService.verifyTwoFactor(otp);
      if (res.success || res.backup_codes) {
        // Store backup codes from API response so we can display them on the done screen
        if (Array.isArray(res.backup_codes)) setBackupCodes(res.backup_codes);
        setStep('done');
      } else {
        setCodeError('Invalid code. Please check your authenticator app and try again.');
        setCode(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error(error);
      setCodeError(extractErrorMessage(error, 'Verification failed. Please try again.'));
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const stepIdx = STEP_INDEX[step];

  return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-6">

      {/* ── Header ── */}
      <div>
        <button
          onClick={() => navigate('/dashboard/settings')}
          className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Settings
        </button>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-accent-emerald" />
          </div>
          <h1 className="font-display text-2xl font-bold text-text-primary tracking-tight">
            Two-Factor Authentication
          </h1>
        </div>
        <p className="text-sm text-text-muted ml-[52px]">
          Add an extra layer of security to your account using an authenticator app.
        </p>
      </div>

      {/* ── Stepper ── */}
      {step !== 'done' && (
        <div className="flex items-center gap-0">
          {STEPS.filter(s => s.id !== 'done').map((s, i, arr) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300
                    ${stepIdx > i
                      ? 'bg-accent-emerald border-accent-emerald text-white'
                      : stepIdx === i
                        ? 'bg-accent-blue border-accent-blue text-white shadow-glow-sm'
                        : 'bg-bg-elevated border-border-subtle text-text-muted'
                    }`}
                >
                  {stepIdx > i ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-[11px] font-medium mt-1 transition-colors
                  ${stepIdx === i ? 'text-accent-blue-bright' : stepIdx > i ? 'text-accent-emerald' : 'text-text-muted'}`}
                >
                  {s.label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div className={`h-px flex-1 mx-1 mb-5 transition-colors duration-300
                  ${stepIdx > i ? 'bg-accent-emerald/50' : 'bg-border-subtle'}`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Step Content Card ── */}
      <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm animate-slide-up">

        {/* ════ INTRO ════ */}
        {step === 'intro' && (
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-accent-blue/5 border border-accent-blue/15">
              <ShieldCheck className="w-5 h-5 text-accent-blue-bright shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-text-primary mb-1">What is 2FA?</p>
                <p className="text-sm text-text-muted leading-relaxed">
                  Two-factor authentication adds a second verification step when you sign in.
                  Even if someone knows your password, they won't be able to access your account without your phone.
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-text-dim uppercase tracking-wider mb-3">
                Recommended authenticator apps
              </p>
              <div className="grid grid-cols-2 gap-2">
                {APPS.map(app => (
                  <div
                    key={app.name}
                    className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated border border-border-subtle hover:border-border-default transition-colors"
                  >
                    <span className="text-xl leading-none">{app.icon}</span>
                    <p className="text-sm font-medium text-text-primary leading-tight">{app.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-accent-amber/5 border border-accent-amber/15 text-xs text-text-muted leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
              Make sure your authenticator app is installed and ready before continuing. You'll need to scan a QR code on the next step.
            </div>

            {/* API error */}
            {setupError && (
              <div className="flex items-center gap-2 text-xs text-accent-red bg-accent-red/5 border border-accent-red/20 rounded-xl px-4 py-3">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {setupError}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-border-subtle">
              {/* FIX: show spinner while API call is in flight */}
              <Button onClick={handleSetup} disabled={loading}>
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Setting up…</>
                ) : (
                  <>Get Started <ChevronRight className="w-4 h-4" /></>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* ════ SCAN ════ */}
        {step === 'scan' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-text-primary mb-1">Scan the QR code</h2>
              <p className="text-sm text-text-muted">
                Open your authenticator app and scan the QR code below.
              </p>
            </div>

            {/* QR image — FIX: only set qrError when the src is non-empty and fails to load */}
            <div className="flex flex-col items-center gap-4">
              <div className="p-3 rounded-2xl bg-white inline-block shadow-sm">
                {qrCodeUrl && !qrError ? (
                  <img
                    src={qrCodeUrl}
                    alt="TOTP QR Code"
                    width={200}
                    height={200}
                    className="rounded-lg block"
                    onError={() => setQrError(true)}
                  />
                ) : qrError ? (
                  <div className="w-[200px] h-[200px] flex flex-col items-center justify-center gap-2 text-center bg-bg-elevated rounded-lg">
                    <RefreshCw className="w-8 h-8 text-text-muted" />
                    <p className="text-xs text-text-muted px-4">QR code unavailable. Use the manual key below.</p>
                  </div>
                ) : (
                  /* Loading skeleton while URL hasn't arrived yet */
                  <div className="w-[200px] h-[200px] flex items-center justify-center bg-bg-elevated rounded-lg">
                    <Loader2 className="w-8 h-8 text-text-muted animate-spin" />
                  </div>
                )}
              </div>

              {/* Manual secret key — FIX: only renders when secret is non-empty */}
              {secret && (
                <div className="w-full">
                  <p className="text-xs text-text-muted mb-2 text-center">
                    Can't scan? Enter this key manually in your app:
                  </p>
                  <div className="flex items-center gap-2 bg-bg-elevated border border-border-subtle rounded-xl px-4 py-3">
                    <code className="flex-1 text-sm font-mono text-accent-cyan tracking-widest select-all break-all">
                      {secret.match(/.{1,4}/g)?.join(' ')}
                    </code>
                    <button
                      onClick={handleCopySecret}
                      className="text-text-muted hover:text-text-secondary transition-colors shrink-0"
                      title="Copy secret key"
                    >
                      {copied
                        ? <CheckCircle2 className="w-4 h-4 text-accent-emerald" />
                        : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-text-muted mt-2 text-center">
                    Type: <span className="text-text-secondary">Time-based (TOTP)</span>
                    &nbsp;·&nbsp;Period: <span className="text-text-secondary">30s</span>
                    &nbsp;·&nbsp;Digits: <span className="text-text-secondary">6</span>
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <Button variant="ghost" size="sm" onClick={() => setStep('intro')}>
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </Button>
              <Button onClick={() => setStep('verify')}>
                I've scanned the code <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ════ VERIFY ════ */}
        {step === 'verify' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-text-primary mb-1">Enter the 6-digit code</h2>
              <p className="text-sm text-text-muted">
                Open your authenticator app and enter the current code shown for LinkedPost.
              </p>
            </div>

            {/* OTP digit boxes */}
            <div className="flex justify-center gap-2" onPaste={handleCodePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { inputRefs.current[i] = el; }}
                  id={`otp-digit-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleCodeChange(i, e.target.value)}
                  onKeyDown={e => handleCodeKeyDown(i, e)}
                  className={`w-12 h-14 text-center text-xl font-mono font-bold rounded-xl border-2
                    bg-bg-elevated text-text-primary caret-accent-blue
                    focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20
                    transition-all duration-150
                    ${codeError
                      ? 'border-accent-red/60 bg-accent-red/5'
                      : 'border-border-subtle hover:border-border-default'}
                    ${digit && !codeError ? 'border-accent-blue/60 text-accent-cyan' : ''}
                  `}
                />
              ))}
            </div>

            {codeError && (
              <p className="text-xs text-accent-red text-center flex items-center justify-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {codeError}
              </p>
            )}

            <p className="text-xs text-text-muted text-center">
              The code refreshes every 30 seconds. If it's expired, wait for the next one.
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <Button variant="ghost" size="sm" onClick={() => { setStep('scan'); setCode(['', '', '', '', '', '']); setCodeError(''); }}>
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </Button>
              <Button
                onClick={handleVerify}
                isLoading={isVerifying}
                disabled={code.join('').length < 6 || isVerifying}
              >
                {isVerifying ? 'Verifying…' : 'Verify & Enable 2FA'}
              </Button>
            </div>
          </div>
        )}

        {/* ════ DONE ════ */}
        {step === 'done' && (
          <div className="flex flex-col items-center text-center gap-6 animate-slide-up">

            {/* Success header */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-accent-emerald/15 border-2 border-accent-emerald/40 flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8 text-accent-emerald" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent-emerald rounded-full flex items-center justify-center border-2 border-bg-surface">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-text-primary mb-1">2FA Enabled!</h2>
                <p className="text-sm text-text-muted max-w-sm leading-relaxed">
                  Your account is now protected. You'll be asked for a code each time you sign in.
                </p>
              </div>
            </div>

            {/* Backup codes section */}
            <div className="w-full text-left space-y-3">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-accent-amber/5 border border-accent-amber/20">
                <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-text-primary mb-0.5">Save these backup codes now</p>
                  <p className="text-xs text-text-muted leading-relaxed">
                    These codes are shown <span className="font-semibold text-accent-amber">only once</span>. Each code can be used once if you lose access to your authenticator app.
                  </p>
                </div>
              </div>

              {/* Code grid */}
              {backupCodes.length > 0 ? (
                <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Key className="w-3.5 h-3.5 text-text-muted" />
                    <span className="text-xs font-semibold text-text-dim uppercase tracking-wider">Backup Codes ({backupCodes.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {backupCodes.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          navigator.clipboard.writeText(c);
                          setCopiedCode(c);
                          setTimeout(() => setCopiedCode(null), 1800);
                        }}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-bg-overlay border border-border-subtle hover:border-border-default group transition-colors"
                        title="Click to copy"
                      >
                        <code className="text-xs font-mono text-accent-cyan tracking-wider">{c}</code>
                        {copiedCode === c
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-accent-emerald shrink-0" />
                          : <Copy className="w-3 h-3 text-text-muted opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Fallback if API didn't return codes */
                <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4 text-center">
                  <p className="text-sm text-text-muted">Backup codes will be provided by your account administrator.</p>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 pb-2">
              {backupCodes.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const content = [
                      'LinkedPost — 2FA Backup Codes',
                      '================================',
                      'Keep these codes somewhere safe and accessible.',
                      'Each code can only be used once.',
                      '',
                      ...backupCodes.map((c, i) => `${String(i + 1).padStart(2, '0')}. ${c}`),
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
                  }}
                >
                  <Download className="w-3.5 h-3.5" /> Download Codes
                </Button>
              )}
              <Button onClick={() => navigate('/dashboard/settings')}>
                Return to Settings
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Footer note ── */}
      {step !== 'done' && (
        <div className="flex items-center gap-2 text-xs text-text-muted px-1">
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>Your authenticator app generates codes locally — LinkedPost never has access to them.</span>
        </div>
      )}
    </div>
  );
}
