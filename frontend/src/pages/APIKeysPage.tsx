import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Key, Save, Sparkles, Linkedin, CheckCircle2, AlertTriangle, Pencil, X, ShieldCheck } from 'lucide-react';
import { keyService } from '../services/keyService';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import type { AIProvider, APIKeys } from '../types';

// ─── Config ───────────────────────────────────────────────────────────────────

const providerConfig = {
  openai: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: 'OpenAI', sub: 'GPT-4o',     short: 'OAI', placeholder: 'sk-proj-...', hint: 'Find in platform.openai.com' },
  gemini: { bg: 'bg-blue-500/10',    text: 'text-blue-400',    label: 'Gemini', sub: 'Gemini Pro', short: 'G',   placeholder: 'AIza...',      hint: 'Find in Google AI Studio' },
  claude: { bg: 'bg-orange-500/10',  text: 'text-orange-400',  label: 'Claude', sub: 'Sonnet',     short: 'C',   placeholder: 'sk-ant-...',   hint: 'Find in console.anthropic.com' },
};

type EditingKey = 'linkedin' | 'ai' | null;

// ─── Schemas ─────────────────────────────────────────────────────────────────

const linkedinSchema = z.object({
  linkedinApiKey: z.string().min(1, 'LinkedIn API Key is required'),
});

const aiSchema = z.object({
  aiApiKey: z.string().min(1, 'AI API Key is required'),
  aiProvider: z.enum(['openai', 'gemini', 'claude'] as const),
}).superRefine((data, ctx) => {
  const prefixMap = {
    openai: { prefix: 'sk-proj', label: 'OpenAI' },
    gemini: { prefix: 'AIza',   label: 'Gemini' },
    claude: { prefix: 'sk-ant', label: 'Claude' },
  };
  const { prefix, label } = prefixMap[data.aiProvider];
  if (!data.aiApiKey.startsWith(prefix)) {
    ctx.addIssue({
      path: ['aiApiKey'],
      message: `${label} API Key must start with "${prefix}"`,
      code: z.ZodIssueCode.custom,
    });
  }
});

type LinkedinForm = z.infer<typeof linkedinSchema>;
type AIForm = z.infer<typeof aiSchema>;

// ─── Secret Input ─────────────────────────────────────────────────────────────

function SecretInput({
  label, placeholder, hint, error, value, onChange, icon,
}: {
  label: string; placeholder?: string; hint?: string; error?: string;
  value?: string; onChange?: (v: string) => void; icon?: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-text-secondary uppercase tracking-wider flex items-center gap-2">
        {icon}{label}
      </label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          value={value ?? ''}
          onChange={e => onChange?.(e.target.value)}
          autoComplete="off"
          className={`h-10 w-full rounded-lg bg-bg-elevated border px-3 pr-10 text-sm text-text-primary placeholder:text-text-muted transition-all duration-150 focus:outline-none focus:ring-1 font-mono ${
            error
              ? 'border-accent-red/50 focus:border-accent-red focus:ring-accent-red/20'
              : 'border-border-subtle hover:border-border-default focus:border-accent-blue/50 focus:ring-accent-blue/20'
          }`}
        />
        <button type="button" onClick={() => setVisible(!visible)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors">
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-accent-red">{error}</p>}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
}

// ─── Key Row (View Mode) ──────────────────────────────────────────────────────

function KeyRow({ label, icon, masked, onEdit }: {
  label: string; icon: React.ReactNode; masked?: string | null; onEdit: () => void;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-2.5">
        {icon}
        <div>
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">{label}</p>
          <p className="font-mono text-sm text-text-primary mt-0.5">{masked ?? '••••••••••••'}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <CheckCircle2 className="w-3.5 h-3.5 text-accent-emerald" />
        <button onClick={onEdit}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border-subtle text-xs text-text-muted hover:text-text-primary hover:border-border-default transition-all">
          <Pencil className="w-3 h-3" />
          Update
        </button>
      </div>
    </div>
  );
}

// ─── LinkedIn Edit Form ───────────────────────────────────────────────────────

function LinkedinEditForm({ onSave, onCancel }: {
  onSave: (key: string) => Promise<void>; onCancel: () => void;
}) {
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<LinkedinForm>({
    resolver: zodResolver(linkedinSchema),
  });
  const val = watch('linkedinApiKey');
  useEffect(() => { register('linkedinApiKey'); }, [register]);

  return (
    <form onSubmit={handleSubmit(d => onSave(d.linkedinApiKey))}
      className="mt-3 p-4 bg-bg-elevated border border-border-subtle rounded-xl space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-text-primary">Update LinkedIn Key</p>
        <button type="button" onClick={onCancel} className="text-text-muted hover:text-text-primary transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <SecretInput
        label="New LinkedIn API Key"
        placeholder="Enter new LinkedIn API key..."
        hint="Found in your LinkedIn Developer App settings"
        error={errors.linkedinApiKey?.message}
        value={val}
        onChange={v => setValue('linkedinApiKey', v)}
        icon={<Key className="w-3 h-3" />}
      />
      <div className="flex gap-2 pt-1">
        <Button type="submit" size="sm" isLoading={isSubmitting} className="flex-1">
          {!isSubmitting && <Save className="w-3.5 h-3.5" />}
          {!isSubmitting && 'Save'}
        </Button>
        <button type="button" onClick={onCancel}
          className="px-4 py-1.5 rounded-lg border border-border-subtle text-xs text-text-muted hover:text-text-primary transition-all">
          Cancel
        </button>
      </div>
    </form>
  );
}

// ─── AI Edit Form ─────────────────────────────────────────────────────────────

function AIEditForm({ defaultProvider, onSave, onCancel }: {
  defaultProvider: AIProvider;
  onSave: (key: string, provider: AIProvider) => Promise<void>;
  onCancel: () => void;
}) {
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<AIForm>({
    resolver: zodResolver(aiSchema),
    defaultValues: { aiProvider: defaultProvider },
  });
  const aiProvider = watch('aiProvider');
  const val = watch('aiApiKey');
  const config = providerConfig[aiProvider];
  useEffect(() => { register('aiApiKey'); }, [register]);

  return (
    <form onSubmit={handleSubmit(d => onSave(d.aiApiKey, d.aiProvider))}
      className="mt-3 p-4 bg-bg-elevated border border-border-subtle rounded-xl space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-text-primary">Update AI Key</p>
        <button type="button" onClick={onCancel} className="text-text-muted hover:text-text-primary transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Provider selector */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Provider</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(['openai', 'gemini', 'claude'] as AIProvider[]).map(provider => {
            const c = providerConfig[provider];
            return (
              <button key={provider} type="button" onClick={() => setValue('aiProvider', provider)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all duration-150 ${
                  aiProvider === provider
                    ? 'border-accent-blue/40 bg-accent-blue/5 text-text-primary'
                    : 'border-border-subtle text-text-muted hover:border-border-default hover:text-text-secondary'
                }`}>
                <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${c.bg} ${c.text}`}>
                  {c.short}
                </div>
                <span className="text-xs font-medium">{c.label}</span>
                {aiProvider === provider && <CheckCircle2 className="w-3.5 h-3.5 text-accent-blue-bright ml-auto" />}
              </button>
            );
          })}
        </div>
        <input type="hidden" {...register('aiProvider')} />
      </div>

      <SecretInput
        label="New AI API Key"
        placeholder={config.placeholder}
        hint={config.hint}
        error={errors.aiApiKey?.message}
        value={val}
        onChange={v => setValue('aiApiKey', v)}
        icon={<Key className="w-3 h-3" />}
      />
      <div className="flex gap-2 pt-1">
        <Button type="submit" size="sm" isLoading={isSubmitting} className="flex-1">
          {!isSubmitting && <Save className="w-3.5 h-3.5" />}
          {!isSubmitting && 'Save'}
        </Button>
        <button type="button" onClick={onCancel}
          className="px-4 py-1.5 rounded-lg border border-border-subtle text-xs text-text-muted hover:text-text-primary transition-all">
          Cancel
        </button>
      </div>
    </form>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function APIKeysPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [existingKeys, setExistingKeys] = useState<APIKeys | null>(null);
  const [editingKey, setEditingKey] = useState<EditingKey>(null);

  const hasKeys = existingKeys?.hasKeys ?? false;

  const fetchKeys = async () => {
    try {
      const keys = await keyService.getKeys();
      setExistingKeys(keys);
    } catch {
      // no keys yet
    }
  };

  useEffect(() => {
    fetchKeys().finally(() => setIsLoading(false));
  }, []);

  const handleSaveLinkedin = async (linkedinApiKey: string) => {
    try {
      if (hasKeys) {
        await keyService.updateKeys({ linkedinApiKey });
      } else {
        await keyService.createKeys({ linkedinApiKey, aiApiKey: '', aiProvider: 'openai' });
      }
      await fetchKeys();
      setEditingKey(null);
      toast('LinkedIn API key updated', 'success');
    } catch {
      toast('Failed to save LinkedIn key', 'error');
    }
  };

  const handleSaveAI = async (aiApiKey: string, aiProvider: AIProvider) => {
    try {
      if (hasKeys) {
        await keyService.updateKeys({ aiApiKey, aiProvider });
      } else {
        await keyService.createKeys({ linkedinApiKey: '', aiApiKey, aiProvider });
      }
      await fetchKeys();
      setEditingKey(null);
      toast('AI API key updated', 'success');
    } catch {
      toast('Failed to save AI key', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" className="text-accent-blue/40" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">

      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">API Keys</h1>
        <p className="text-xs sm:text-sm text-text-muted">Configure your LinkedIn and AI provider credentials.</p>
      </div>

      {/* Security notice */}
      <div className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-4 bg-accent-amber/5 border border-accent-amber/20 rounded-xl">
        <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
        <p className="text-[11px] sm:text-xs text-text-muted">
          Keys are <span className="text-accent-amber font-medium">encrypted at rest</span>. Once saved, they cannot be viewed — only replaced individually.
        </p>
      </div>

      {/* ── LinkedIn Card ── */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 animate-slide-up opacity-0"
        style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 border border-[#0A66C2]/20 flex items-center justify-center">
            <Linkedin className="w-4 h-4 text-[#0A66C2]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">LinkedIn Integration</p>
            <p className="text-xs text-text-muted">Required for publishing posts</p>
          </div>
        </div>

        {/* saved — show masked row */}
        {existingKeys?.linkedinApiKey && editingKey !== 'linkedin' && (
          <KeyRow
            label="LinkedIn API Key"
            icon={<Key className="w-3.5 h-3.5 text-text-muted" />}
            masked={existingKeys.linkedinApiKey}
            onEdit={() => setEditingKey('linkedin')}
          />
        )}

        {/* not saved yet */}
        {!existingKeys?.linkedinApiKey && editingKey !== 'linkedin' && (
          <div className="flex items-center justify-between py-2">
            <p className="text-xs text-text-dim italic">No key saved yet</p>
            <button onClick={() => setEditingKey('linkedin')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-blue/10 border border-accent-blue/20 text-xs text-accent-blue-bright hover:bg-accent-blue/20 transition-all">
              <Key className="w-3 h-3" /> Add Key
            </button>
          </div>
        )}

        {/* inline edit form */}
        {editingKey === 'linkedin' && (
          <LinkedinEditForm onSave={handleSaveLinkedin} onCancel={() => setEditingKey(null)} />
        )}
      </div>

      {/* ── AI Provider Card ── */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 animate-slide-up opacity-0"
        style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">AI Provider</p>
            <p className="text-xs text-text-muted">Used for post generation</p>
          </div>
          {existingKeys?.aiProvider && (
            <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${providerConfig[existingKeys.aiProvider].bg} ${providerConfig[existingKeys.aiProvider].text}`}>
              {providerConfig[existingKeys.aiProvider].label}
            </span>
          )}
        </div>

        {/* saved */}
        {existingKeys?.aiApiKey && editingKey !== 'ai' && (
          <KeyRow
            label="AI API Key"
            icon={<Key className="w-3.5 h-3.5 text-text-muted" />}
            masked={existingKeys.aiApiKey}
            onEdit={() => setEditingKey('ai')}
          />
        )}

        {/* not saved yet */}
        {!existingKeys?.aiApiKey && editingKey !== 'ai' && (
          <div className="flex items-center justify-between py-2">
            <p className="text-xs text-text-dim italic">No key saved yet</p>
            <button onClick={() => setEditingKey('ai')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-blue/10 border border-accent-blue/20 text-xs text-accent-blue-bright hover:bg-accent-blue/20 transition-all">
              <Key className="w-3 h-3" /> Add Key
            </button>
          </div>
        )}

        {/* inline edit form */}
        {editingKey === 'ai' && (
          <AIEditForm
            defaultProvider={existingKeys?.aiProvider ?? 'openai'}
            onSave={handleSaveAI}
            onCancel={() => setEditingKey(null)}
          />
        )}
      </div>

      {/* All saved indicator */}
      {hasKeys && (
        <div className="flex items-center justify-center gap-2 text-xs text-text-dim py-2">
          <ShieldCheck className="w-3.5 h-3.5 text-accent-emerald" />
          All credentials saved and encrypted
        </div>
      )}
    </div>
  );
}