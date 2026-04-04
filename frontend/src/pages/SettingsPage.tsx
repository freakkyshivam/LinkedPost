import { useAuth } from '../context/AuthContext';
import { Linkedin, CheckCircle2, UserCircle, Key } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';

export function SettingsPage() {
  const { user, redirectToLinkedInConnect } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl space-y-8 animate-fade-in mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
        <p className="text-sm text-text-muted mt-1">Manage your connected accounts and preferences.</p>
      </div>

      {/* Account Info */}
      <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
        <h2 className="text-xs font-semibold text-text-dim uppercase tracking-wider mb-5">Profile Info</h2>
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-bg-overlay border border-border-subtle flex items-center justify-center overflow-hidden shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <UserCircle className="w-8 h-8 text-text-muted" />
            )}
          </div>
          <div>
            <p className="text-lg font-bold text-text-primary">{user?.name}</p>
            <p className="text-sm text-text-muted mt-0.5">{user?.email}</p>
          </div>
        </div>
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
              <CheckCircle2 className="w-4 h-4"/> Active
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
