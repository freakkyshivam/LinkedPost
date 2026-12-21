import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Key, Save, Sparkles, Linkedin, CheckCircle2, AlertTriangle, Pencil, X, ShieldCheck } from 'lucide-react';
import { keyService } from '../services/key.service';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../components/ui/Button';
import { Spinner } from '../../../components/ui/Spinner';
import type { AIProvider, APIKeys } from '../../../types';
import { extractErrorMessage } from '../../../lib/api';

//  Config  

const providerConfig = {
  openai: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: 'OpenAI', short: 'OAI', placeholder: 'sk-proj-...', hint: 'Find in platform.openai.com' },
  gemini: { bg: 'bg-blue-500/10',    text: 'text-blue-400',    label: 'Gemini', short: 'G',   placeholder: 'AIza...',      hint: 'Find in Google AI Studio' },
  claude: { bg: 'bg-orange-500/10',  text: 'text-orange-400',  label: 'Claude', short: 'C',   placeholder: 'sk-ant-...',   hint: 'Find in console.anthropic.com' },
  groq:   { bg: 'bg-red-500/10',     text: 'text-red-400',     label: 'Groq',   short: 'GQ',  placeholder: 'gsk_...',      hint: 'Find in console.groq.com' },
};

type EditingKey = 'linkedin' | 'ai' | null;

// Secret Input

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

//  Key Row (View Mode)  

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

//   AI Edit Form  

function AIEditForm({ existing, onSave, onCancel }: {
  existing: APIKeys | null;
  onSave: (key: string | undefined, provider: AIProvider, modelName: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [aiProvider, setProvider] = useState<AIProvider>(existing?.aiProvider ?? 'openai');
  const [key, setKey] = useState('');
  const [models, setModels] = useState<string[] | null>(null);
  const [model, setModel] = useState(existing?.modelName ?? '');
  const [custom, setCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const config = providerConfig[aiProvider];
  const reuse = existing?.aiProvider === aiProvider;
  const busy = loading || isSubmitting;
  const entered = key.trim() || undefined;

  const chooseProvider = (provider: AIProvider) => {
    if (provider === aiProvider) return;
    setProvider(provider);
    setKey('');
    setModels(null);
    setModel(provider === existing?.aiProvider ? existing.modelName ?? '' : '');
    setCustom(false);
    setError('');
  };

  const discover = async () => {
    if (!reuse && !entered) return setError('Enter your API key to list models.');
    setLoading(true);
    setError('');
    try {
      const list = await keyService.models({ aiProvider, aiApiKey: entered });
      setModels(list);
      setCustom(list.length === 0 || (!!model && !list.includes(model)));
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load models. Try a custom ID.'));
    } finally {
      setLoading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!reuse && !entered) return setError('Enter your API key for this provider.');
    if (!model.trim()) return setError('Select a text model or enter its ID.');
    setError('');
    setSubmitting(true);
    try {
      await onSave(entered, aiProvider, model.trim());
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to save configuration.'));
    } finally {
      setSubmitting(false);
    }
  };
  const control = 'w-full h-10 rounded-lg border border-border-subtle bg-bg-base px-3 text-sm text-text-primary';
  return (
    <form onSubmit={submit}
      className="mt-3 p-4 bg-bg-elevated border border-border-subtle rounded-xl space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-text-primary">AI configuration</p>
        <button type="button" onClick={onCancel} className="text-text-muted hover:text-text-primary transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <fieldset disabled={busy} className="min-w-0 space-y-3">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Provider</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(['openai', 'gemini', 'claude', 'groq'] as AIProvider[]).map(provider => {
            const c = providerConfig[provider];
            return (
              <button key={provider} type="button" onClick={() => chooseProvider(provider)}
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
      </div>

      <SecretInput
        label={reuse ? 'Replace API key (optional)' : 'API key'}
        placeholder={reuse ? 'Leave blank to keep the saved key' : config.placeholder}
        hint={config.hint}
        value={key}
        onChange={v => { setKey(v); setModels(null); setError(''); }}
        icon={<Key className="w-3 h-3" />}
      />
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="model-list" className="text-xs font-medium text-text-secondary">Text generation model</label>
        <button type="button" onClick={discover} className="text-xs text-accent-blue-bright">
          {loading ? 'Loading…' : models ? 'Refresh models' : 'Load models'}
        </button>
      </div>
      <select id="model-list" className={control} value={custom ? '__custom' : model}
        onChange={e => {
          const next = e.target.value;
          setCustom(next === '__custom');
          setModel(next === '__custom' ? '' : next);
          setError('');
        }}>
        <option value="" disabled>Load models or enter a custom ID</option>
        {!custom && model && !models?.includes(model) && <option value={model}>{model}</option>}
        {models?.map(id => <option key={id} value={id}>{id}</option>)}
        <option value="__custom">Custom model ID</option>
      </select>
      {models?.length === 0 && <p className="text-xs text-text-muted">No compatible models listed. Enter a text model ID.</p>}
      {custom && <input aria-label="Custom model ID" className={control} placeholder="Model ID from provider"
        maxLength={255} value={model} onChange={e => setModel(e.target.value)} />}
      <p className="text-xs text-text-muted">Saving checks model access without generating content. Some models may not support chat.</p>
      {error && <p role="alert" className="text-xs text-accent-red">{error}</p>}
      </fieldset>
      <div className="flex gap-2 pt-1">
        <Button type="submit" size="sm" disabled={busy} isLoading={isSubmitting} className="flex-1">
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

// ─── Main Page 

export function APIKeysPage() {
  const { toast } = useToast();
  const { user, redirectToLinkedInConnect } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [existingKeys, setExistingKeys] = useState<APIKeys | null>(null);
  const [editingKey, setEditingKey] = useState<EditingKey>(null);

  const hasKeys = existingKeys?.hasKeys ?? false;

  const fetchKeys = async () => {
    try {
      const keys = await keyService.getKeys();
      setExistingKeys(keys);
    } catch(err) {
      // no keys yet
      console.error(extractErrorMessage(err, 'Failed to load API keys'));
    }
  };

  useEffect(() => {
    fetchKeys().finally(() => setIsLoading(false));
  }, []);

  const handleSaveAI = async (aiApiKey: string | undefined, aiProvider: AIProvider, modelName: string) => {
    await keyService.saveKeys({ aiApiKey, aiProvider, modelName });
    await fetchKeys();
    setEditingKey(null);
    toast('AI configuration updated', 'success');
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
        <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">API Keys & Credentials</h1>
        <p className="text-xs sm:text-sm text-text-muted">Configure your LinkedIn and AI provider credentials.</p>
      </div>

      {/* Security notice */}
      <div className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-4 bg-accent-amber/5 border border-accent-amber/20 rounded-xl">
        <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
        <p className="text-[11px] sm:text-xs text-text-muted">
          Keys are <span className="text-accent-amber font-medium">encrypted at rest</span>. Once saved, they cannot be viewed — only replaced individually.
        </p>
      </div>

      {/* ── LinkedIn Connection Card ── */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 animate-slide-up opacity-0"
        style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        <div className="flex items-center gap-2.5 mb-3 justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 border border-[#0A66C2]/20 flex items-center justify-center shrink-0">
              <Linkedin className="w-4 h-4 text-[#0A66C2]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">LinkedIn Account</p>
              <p className="text-xs text-text-muted">Used for publishing automated or manual posts</p>
            </div>
          </div>
          <div className="shrink-0">
            {user?.isLinkedInConnected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium border bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium border bg-accent-red/10 text-accent-red border-accent-red/20">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />
                Setup Required
              </span>
            )}
          </div>
        </div>

        <div className="border-t border-border-subtle pt-4 mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-text-secondary">Connection Status</p>
            <p className="text-xs text-text-muted">
              {user?.isLinkedInConnected 
                ? `Your account is securely connected. Ready to publish posts.` 
                : 'LinkedPost requires authorization to share content on your behalf.'}
            </p>
          </div>
          {user?.isLinkedInConnected ? (
            <Link
              to="/dashboard/settings"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs text-text-muted hover:text-text-primary hover:border-border-default transition-all whitespace-nowrap shrink-0 text-center justify-center bg-bg-overlay"
            >
              Manage Connection
            </Link>
          ) : (
            <button
              onClick={redirectToLinkedInConnect}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-medium transition-all whitespace-nowrap shrink-0 text-center justify-center cursor-pointer border-none"
            >
              <Linkedin className="w-3.5 h-3.5" />
              Connect Profile
            </button>
          )}
        </div>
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
            <p className="text-xs text-text-muted break-all">{existingKeys?.modelName ?? 'Used for post generation'}</p>
          </div>
          {existingKeys?.aiProvider && (
            <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${providerConfig[existingKeys.aiProvider].bg} ${providerConfig[existingKeys.aiProvider].text}`}>
              {providerConfig[existingKeys.aiProvider].label}
            </span>
          )}
        </div>

        {/* saved */}
        {existingKeys?.hasKeys && editingKey !== 'ai' && (
          <KeyRow
            label="AI API Key"
            icon={<Key className="w-3.5 h-3.5 text-text-muted" />}
            masked={existingKeys.aiApiKey}
            onEdit={() => setEditingKey('ai')}
          />
        )}

        {/* not saved yet */}
        {!existingKeys?.hasKeys && editingKey !== 'ai' && (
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
            existing={existingKeys}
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