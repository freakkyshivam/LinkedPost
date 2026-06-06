import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle2, Shield } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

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
  weak:        { label: 'Weak',        color: 'bg-accent-red',    bars: 1 },
  fair:        { label: 'Fair',        color: 'bg-accent-amber',  bars: 2 },
  strong:      { label: 'Strong',      color: 'bg-accent-emerald', bars: 3 },
  'very-strong': { label: 'Very Strong', color: 'bg-accent-cyan', bars: 4 },
};

const requirements = [
  { label: 'At least 8 characters',    test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter',      test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number',               test: (p: string) => /[0-9]/.test(p) },
  { label: 'One special character',    test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function SetPasswordPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const hasPassword = user?.hasPassword ?? false;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent]   = useState(false);
  const [showNew, setShowNew]           = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);

  const [isSaving, setIsSaving]   = useState(false);
  const [success, setSuccess]     = useState(false);
  const [errors, setErrors]       = useState<Record<string, string>>({});

  const strength   = getPasswordStrength(newPassword);
  const strengthCfg = strengthConfig[strength];

  const validate = () => {
    const e: Record<string, string> = {};
    if (hasPassword && !currentPassword) e.currentPassword = 'Current password is required.';
    if (newPassword.length < 8) e.newPassword = 'Password must be at least 8 characters.';
    if (hasPassword && newPassword === currentPassword && newPassword.length > 0)
      e.newPassword = 'New password must differ from the current one.';
    if (confirmPassword !== newPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    if (Object.keys(validation).length) { setErrors(validation); return; }
    setErrors({});
    setIsSaving(true);
    // --- UI-only mock: replace with real API call ---
    await new Promise(r => setTimeout(r, 1200));
    setIsSaving(false);
    setSuccess(true);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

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
            ? 'Update your account password. We recommend using a unique, strong password.'
            : 'Set a password to enable email-based sign-in for your account.'}
        </p>
      </div>

      {/* Success banner */}
      {success && (
        <div className="flex items-center gap-3 bg-accent-emerald/10 border border-accent-emerald/25 rounded-xl px-4 py-3 animate-slide-up">
          <CheckCircle2 className="w-5 h-5 text-accent-emerald shrink-0" />
          <p className="text-sm font-medium text-accent-emerald">Password updated successfully!</p>
        </div>
      )}

      {/* Form card */}
      <form onSubmit={handleSubmit} className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm space-y-5">

        {/* Current password — only shown when the user already has one */}
        {hasPassword && (
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Current Password</label>
            <div className="relative">
              <Input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={e => { setCurrentPassword(e.target.value); setErrors(prev => ({ ...prev, currentPassword: '' })); }}
                placeholder="Enter your current password"
                error={errors.currentPassword}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(v => !v)}
                className="absolute right-3 top-2.5 text-text-muted hover:text-text-secondary transition-colors"
                tabIndex={-1}
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {hasPassword && <div className="h-px bg-border-subtle" />}

        {/* New password */}
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">New Password</label>
          <div className="relative">
            <Input
              type={showNew ? 'text' : 'password'}
              value={newPassword}
              onChange={e => { setNewPassword(e.target.value); setErrors(prev => ({ ...prev, newPassword: '' })); }}
              placeholder="Create a strong password"
              error={errors.newPassword}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowNew(v => !v)}
              className="absolute right-3 top-2.5 text-text-muted hover:text-text-secondary transition-colors"
              tabIndex={-1}
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Strength meter */}
          {newPassword.length > 0 && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Password strength</span>
                <span className={`text-xs font-semibold ${strength === 'weak' ? 'text-accent-red' : strength === 'fair' ? 'text-accent-amber' : 'text-accent-emerald'}`}>
                  {strengthCfg.label}
                </span>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(bar => (
                  <div
                    key={bar}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${bar <= strengthCfg.bars ? strengthCfg.color : 'bg-border-subtle'}`}
                  />
                ))}
              </div>

              {/* Requirements checklist */}
              <div className="grid grid-cols-2 gap-1 pt-1">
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
        </div>

        {/* Confirm password */}
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Confirm New Password</label>
          <div className="relative">
            <Input
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={e => { setConfirmPassword(e.target.value); setErrors(prev => ({ ...prev, confirmPassword: '' })); }}
              placeholder="Re-enter your new password"
              error={errors.confirmPassword}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(v => !v)}
              className="absolute right-3 top-2.5 text-text-muted hover:text-text-secondary transition-colors"
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {confirmPassword.length > 0 && confirmPassword === newPassword && !errors.confirmPassword && (
            <p className="text-xs text-accent-emerald flex items-center gap-1 mt-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
            </p>
          )}
        </div>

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
              {isSaving ? (hasPassword ? 'Updating…' : 'Setting…') : (hasPassword ? 'Update Password' : 'Set Password')}
            </Button>
          </div>
        </div>
      </form>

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
