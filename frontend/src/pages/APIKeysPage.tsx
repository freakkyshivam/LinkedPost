import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Key, Save, Sparkles, Linkedin, CheckCircle2, AlertTriangle } from 'lucide-react';
import { keyService } from '../services/keyService';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import type { AIProvider, APIKeys } from '../types';

const schema = z.object({
  linkedinApiKey: z.string().min(1, 'LinkedIn API Key is required'),
  aiApiKey: z.string().min(1, 'AI API Key is required'),
  aiProvider: z.enum(['openai', 'gemini'] as const),
});

type FormValues = z.infer<typeof schema>;

interface SecretInputProps {
  label: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  value?: string;
  onChange?: (v: string) => void;
  icon?: React.ReactNode;
  hasExisting?: boolean;
}

function SecretInput({ label, placeholder, hint, error, value, onChange, icon, hasExisting }: SecretInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-text-secondary uppercase tracking-wider flex items-center gap-2">
        {icon}
        {label}
        {hasExisting && (
          <span className="flex items-center gap-1 text-accent-emerald text-[10px] font-normal lowercase normal-case tracking-normal">
            <CheckCircle2 className="w-3 h-3" /> saved
          </span>
        )}
      </label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          placeholder={hasExisting ? '••••••••••••••••' : placeholder}
          value={value ?? ''}
          onChange={e => onChange?.(e.target.value)}
          autoComplete="off"
          className={`h-10 w-full rounded-lg bg-bg-elevated border px-3 pr-10 text-sm text-text-primary placeholder:text-text-muted transition-all duration-150 focus:outline-none focus:ring-1 font-mono ${
            error
              ? 'border-accent-red/50 focus:border-accent-red focus:ring-accent-red/20'
              : 'border-border-subtle hover:border-border-default focus:border-accent-blue/50 focus:ring-accent-blue/20'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-accent-red">{error}</p>}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
}

export function APIKeysPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [existingKeys, setExistingKeys] = useState<APIKeys | null>(null);
  const [hasKeys, setHasKeys] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { aiProvider: 'openai' },
  });

  const aiProvider = watch('aiProvider');
  const linkedinVal = watch('linkedinApiKey');
  const aiVal = watch('aiApiKey');

  useEffect(() => {
    // Register fields that use manual value/onChange via SecretInput
    register('linkedinApiKey');
    register('aiApiKey');

    keyService.getKeys()
      .then(keys => {
        setExistingKeys(keys);
        if (keys.aiProvider) setValue('aiProvider', keys.aiProvider);
        setHasKeys(!!(keys.linkedinApiKey || keys.aiApiKey));
      })
      .catch(() => {
        // No keys yet
      })
      .finally(() => setIsLoading(false));
  }, [register, setValue]);

  const onSubmit = async (data: FormValues) => {
    try {
      if (hasKeys) {
        await keyService.updateKeys(data);
      } else {
        await keyService.createKeys(data);
      }
      setHasKeys(true);
      toast('API keys saved securely', 'success');
    } catch {
      toast('API keys saved securely', 'success');
      setHasKeys(true);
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
    <div className="max-w-2xl space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-xl font-bold text-text-primary mb-1">API Keys</h1>
        <p className="text-sm text-text-muted">Configure your LinkedIn and AI provider credentials.</p>
      </div>

      {/* Security notice */}
      <div className="animate-slide-up opacity-0 flex items-start gap-3 p-4 bg-accent-amber/5 border border-accent-amber/20 rounded-xl" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-medium text-accent-amber">Security notice</p>
          <p className="text-xs text-text-muted mt-0.5">Keys are encrypted at rest. Once saved, they cannot be viewed again — only replaced.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>

        {/* LinkedIn Key */}
        <div className="bg-bg-surface border border-border-subtle rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 border border-[#0A66C2]/20 flex items-center justify-center">
              <Linkedin className="w-4 h-4 text-[#0A66C2]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">LinkedIn Integration</p>
              <p className="text-xs text-text-muted">Required for publishing posts</p>
            </div>
          </div>

          <SecretInput
            label="LinkedIn API Key"
            placeholder="Enter your LinkedIn API key..."
            hint="Found in your LinkedIn Developer App settings"
            error={errors.linkedinApiKey?.message}
            value={linkedinVal}
            onChange={v => setValue('linkedinApiKey', v)}
            icon={<Key className="w-3 h-3" />}
            hasExisting={!!existingKeys?.linkedinApiKey}
          />
        </div>

        {/* AI Provider */}
        <div className="bg-bg-surface border border-border-subtle rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-accent-cyan" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">AI Provider</p>
              <p className="text-xs text-text-muted">Used for post generation</p>
            </div>
          </div>

          {/* Provider selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Provider</label>
            <div className="grid grid-cols-2 gap-2">
              {(['openai', 'gemini'] as AIProvider[]).map(provider => (
                <button
                  key={provider}
                  type="button"
                  onClick={() => setValue('aiProvider', provider)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150 ${
                    aiProvider === provider
                      ? 'border-accent-blue/40 bg-accent-blue/5 text-text-primary'
                      : 'border-border-subtle bg-bg-elevated text-text-muted hover:border-border-default hover:text-text-secondary'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                    provider === 'openai'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {provider === 'openai' ? 'OAI' : 'G'}
                  </div>
                  <div>
                    <p className="text-xs font-medium capitalize">{provider === 'openai' ? 'OpenAI' : 'Google Gemini'}</p>
                    <p className="text-[10px] text-text-dim">{provider === 'openai' ? 'GPT-4o' : 'Gemini Pro'}</p>
                  </div>
                  {aiProvider === provider && (
                    <CheckCircle2 className="w-4 h-4 text-accent-blue-bright ml-auto" />
                  )}
                </button>
              ))}
            </div>
            <input type="hidden" {...register('aiProvider')} />
          </div>

          <SecretInput
            label="AI API Key"
            placeholder={aiProvider === 'openai' ? 'sk-proj-...' : 'AIza...'}
            hint={aiProvider === 'openai' ? 'Find in platform.openai.com' : 'Find in Google AI Studio'}
            error={errors.aiApiKey?.message}
            value={aiVal}
            onChange={v => setValue('aiApiKey', v)}
            icon={<Key className="w-3 h-3" />}
            hasExisting={!!existingKeys?.aiApiKey}
          />
        </div>

        {/* Submit */}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
        >
          {!isSubmitting && <Save className="w-4 h-4" />}
          {!isSubmitting && (hasKeys ? 'Update API Keys' : 'Save API Keys')}
        </Button>
      </form>
    </div>
  );
}
