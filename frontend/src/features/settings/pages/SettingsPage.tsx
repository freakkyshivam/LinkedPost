import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  Linkedin, CheckCircle2, UserCircle, Key, Edit2, Lock,
  ShieldCheck, AlertTriangle, Loader2, Eye, EyeOff,
  RefreshCw, ShieldOff, X, MailCheck,
  PenTool, Languages, Smile, Hash, ChevronDown, Zap, Mail, Clock,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { useNavigate } from 'react-router-dom';
import api, { extractErrorMessage } from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';
import { twoFactorService } from '../../auth/services/two-factor.service';
import { userService } from '../services/user.service';
import { VerifyModal, BackupCodesModal } from '../components/SettingsModals';
import { UserPreferencesCard } from '../components/UserPreferencesCard';
import { PostingSchedulerCard } from '../components/PostingSchedulerCard';

type TwoFAAction = 'generate-backup' | 'disable-2fa';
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
      await api.patch('/api/v1/user/me', { name, avatar });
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

  /* User Persona State */
  const [isEditingPersona, setIsEditingPersona] = useState(false);
  const [isSavingPersona, setIsSavingPersona] = useState(false);

  // Persona Fields
  const currentPersona = user?.is_user_persona || user?.is_user_profile || { role: 'Developer', focus: '', goal: '' };
  const [role, setRole] = useState<'Student' | 'Developer' | 'Job Seeker' | 'Intern' | 'HR' | 'Founder' | 'Freelancer' | 'Other'>(currentPersona.role as any);
  const [focus, setFocus] = useState(currentPersona.focus);
  const [goal, setGoal] = useState(currentPersona.goal);

  // Writing Style Fields
  const [tone, setTone] = useState<'Professional' | 'Casual' | 'Technical' | 'Storytelling' | 'Motivational' | 'Other'>('Professional');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [language, setLanguage] = useState<'English' | 'Hinglish'>('English');
  const [emojiEnabled, setEmojiEnabled] = useState(false);
  const [hashtagEnabled, setHashtagEnabled] = useState(true);
  const [isLoadingWriting, setIsLoadingWriting] = useState(true);

  // Sync state if user persona updates in AuthContext
  useEffect(() => {
    const persona = user?.is_user_persona || user?.is_user_profile;
    if (persona) {
      setRole(persona.role as any);
      setFocus(persona.focus);
      setGoal(persona.goal);
    }
  }, [user]);

  // Fetch writing style on mount
  useEffect(() => {
    const fetchWritingStyle = async () => {
      try {
        const { data } = await api.get('/api/v2/user/writing-style');
        if (data.success && data.result) {
          setTone(data.result.tone);
          setLength(data.result.post_length);
          setLanguage(data.result.post_language);
          setEmojiEnabled(data.result.emoji_enabled);
          setHashtagEnabled(data.result.hashtag_enabled);
        }
      } catch (err) {
        console.error('Failed to load writing style', err);
      } finally {
        setIsLoadingWriting(false);
      }
    };
    fetchWritingStyle();
  }, []);

  const handleSavePersona = async () => {
    setIsSavingPersona(true);
    try {
      await api.post('/api/v2/user/onboarding', {
        role,
        focus: focus.trim(),
        goal: goal.trim(),
      });
      await refreshSession();
      setIsEditingPersona(false);
      toast('Professional persona updated successfully', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to update persona'), 'error');
    } finally {
      setIsSavingPersona(false);
    }
  };

  // Direct update handler for writing style
  const handleUpdateWritingStyle = async (updates: {
    tone?: typeof tone;
    post_length?: typeof length;
    post_language?: typeof language;
    emoji_enabled?: typeof emojiEnabled;
    hashtag_enabled?: typeof hashtagEnabled;
  }) => {
    if (updates.tone !== undefined) setTone(updates.tone);
    if (updates.post_length !== undefined) setLength(updates.post_length);
    if (updates.post_language !== undefined) setLanguage(updates.post_language);
    if (updates.emoji_enabled !== undefined) setEmojiEnabled(updates.emoji_enabled);
    if (updates.hashtag_enabled !== undefined) setHashtagEnabled(updates.hashtag_enabled);

    try {
      const payload = {
        tone: updates.tone ?? tone,
        post_length: updates.post_length ?? length,
        post_language: updates.post_language ?? language,
        emoji_enabled: updates.emoji_enabled ?? emojiEnabled,
        hashtag_enabled: updates.hashtag_enabled ?? hashtagEnabled,
      };

      await api.patch('/api/v2/user/writing-style', payload);
      toast('Writing preference saved', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to save writing preference'), 'error');
      // Reload on error
      try {
        const { data } = await api.get('/api/v2/user/writing-style');
        if (data.success && data.result) {
          setTone(data.result.tone);
          setLength(data.result.post_length);
          setLanguage(data.result.post_language);
          setEmojiEnabled(data.result.emoji_enabled);
          setHashtagEnabled(data.result.hashtag_enabled);
        }
      } catch (_) {}
    }
  };

  /* User Preferences State */
  const [autoPublishEnabled, setAutoPublishEnabled] = useState(false);
  const [emailNotificationEnabled, setEmailNotificationEnabled] = useState(true);
  const [reviewWindowsHours, setReviewWindowsHours] = useState(24);
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(true);

  // Fetch preferences on mount
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const { data } = await api.get('/api/v2/user/preferences');
        if (data.success && data.result) {
          setAutoPublishEnabled(data.result.auto_publish_enabled);
          setEmailNotificationEnabled(data.result.email_notification_enabled);
          setReviewWindowsHours(data.result.review_windows_hours);
        }
      } catch (err) {
        console.error('Failed to load preferences', err);
      } finally {
        setIsLoadingPreferences(false);
      }
    };
    fetchPreferences();
  }, []);

  // Direct update handler for user preferences
  const handleUpdatePreferences = async (updates: {
    auto_publish_enabled?: boolean;
    email_notification_enabled?: boolean;
    review_windows_hours?: number;
  }) => {
    if (updates.auto_publish_enabled !== undefined) setAutoPublishEnabled(updates.auto_publish_enabled);
    if (updates.email_notification_enabled !== undefined) setEmailNotificationEnabled(updates.email_notification_enabled);
    if (updates.review_windows_hours !== undefined) setReviewWindowsHours(updates.review_windows_hours);

    try {
      const payload = {
        auto_publish_enabled: updates.auto_publish_enabled !== undefined ? updates.auto_publish_enabled : autoPublishEnabled,
        email_notification_enabled: updates.email_notification_enabled !== undefined ? updates.email_notification_enabled : emailNotificationEnabled,
        review_windows_hours: updates.review_windows_hours !== undefined ? updates.review_windows_hours : reviewWindowsHours,
      };

      await api.patch('/api/v2/user/preferences', payload);
      toast('Preference saved', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to save preference'), 'error');
      // Reload on error
      try {
        const { data } = await api.get('/api/v2/user/preferences');
        if (data.success && data.result) {
          setAutoPublishEnabled(data.result.auto_publish_enabled);
          setEmailNotificationEnabled(data.result.email_notification_enabled);
          setReviewWindowsHours(data.result.review_windows_hours);
        }
      } catch (_) {}
    }
  };

  /* User Schedule State (V2) */
  const [schedule, setSchedule] = useState<any>(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(true);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const data = await userService.getUserSchedule();
        setSchedule(data);
      } catch (err) {
        console.error('Failed to load schedule', err);
      } finally {
        setIsLoadingSchedule(false);
      }
    };
    fetchSchedule();
  }, []);

  const handleUpdateSchedule = async (updates: {
    frequency?: string;
    hour?: number;
    minute?: number;
    timezone?: string;
    is_active?: boolean;
  }) => {
    if (!schedule) return;
    
    // Update local state first for instant responsiveness
    const updated = { ...schedule, ...updates };
    setSchedule(updated);

    try {
      await userService.updateUserSchedule(updates);
      toast('Schedule preferences updated', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to update schedule'), 'error');
      // Reload on error
      try {
        const data = await userService.getUserSchedule();
        setSchedule(data);
      } catch (_) {}
    }
  };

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

      {/* Preferences Section */}
      <div>
        <h2 className="text-xs font-semibold text-text-dim uppercase tracking-wider mb-3">Preferences</h2>
        <div className="space-y-4">
          
          {/* Card 1: User Persona */}
          <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-text-primary">Professional Persona</h3>
                <p className="text-xs text-text-muted mt-0.5">Define your background, role, and goal for target alignment.</p>
              </div>
              {!isEditingPersona && (
                <Button variant="ghost" size="sm" onClick={() => setIsEditingPersona(true)} className="h-8 px-2">
                  <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit Persona
                </Button>
              )}
            </div>

            {isEditingPersona ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">Professional Role</label>
                    <div className="relative">
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as any)}
                        className="w-full h-10 rounded-lg bg-bg-elevated border border-border-subtle px-3 pr-8 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue/20 focus:border-accent-blue/40 appearance-none cursor-pointer"
                      >
                        <option value="Developer">Developer</option>
                        <option value="Founder">Founder</option>
                        <option value="Freelancer">Freelancer</option>
                        <option value="Job Seeker">Job Seeker</option>
                        <option value="Intern">Intern</option>
                        <option value="HR">HR / Recruiter</option>
                        <option value="Student">Student</option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <Input
                      label="Focus Area"
                      placeholder="e.g. Frontend Development, Rust"
                      value={focus}
                      onChange={(e) => setFocus(e.target.value)}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Input
                      label="Primary Posting Goal"
                      placeholder="e.g. Build personal brand, share technical insights"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button size="sm" onClick={handleSavePersona} isLoading={isSavingPersona} disabled={focus.trim().length === 0 || goal.trim().length === 0}>
                    Save Persona
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => {
                    setIsEditingPersona(false);
                    setRole(currentPersona.role as any);
                    setFocus(currentPersona.focus);
                    setGoal(currentPersona.goal);
                  }} disabled={isSavingPersona}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-bg-overlay border border-border-subtle flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue-bright shrink-0 mt-0.5">
                  <PenTool className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">{currentPersona.role || 'Not set'}</p>
                  <p className="text-xs text-text-secondary mt-0.5"><span className="text-text-muted">Focus:</span> {currentPersona.focus || 'Not set'}</p>
                  <p className="text-xs text-text-secondary mt-0.5"><span className="text-text-muted">Goal:</span> {currentPersona.goal || 'Not set'}</p>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Writing Style */}
          <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
            <div className="mb-5">
              <h3 className="text-base font-semibold text-text-primary">Writing Style</h3>
              <p className="text-xs text-text-muted mt-0.5">Customize the formatting, length, and language for post generations. Updates are saved automatically.</p>
            </div>

            {isLoadingWriting ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="w-6 h-6 text-accent-blue animate-spin" />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">Writing Tone</label>
                    <div className="relative">
                      <select
                        value={tone}
                        onChange={(e) => handleUpdateWritingStyle({ tone: e.target.value as any })}
                        className="w-full h-10 rounded-lg bg-bg-elevated border border-border-subtle px-3 pr-8 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue/20 focus:border-accent-blue/40 appearance-none cursor-pointer"
                      >
                        <option value="Professional">Professional</option>
                        <option value="Casual">Casual</option>
                        <option value="Technical">Technical</option>
                        <option value="Storytelling">Storytelling</option>
                        <option value="Motivational">Motivational</option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">Post Language</label>
                    <div className="relative">
                      <select
                        value={language}
                        onChange={(e) => handleUpdateWritingStyle({ post_language: e.target.value as any })}
                        className="w-full h-10 rounded-lg bg-bg-elevated border border-border-subtle px-3 pr-8 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue/20 focus:border-accent-blue/40 appearance-none cursor-pointer"
                      >
                        <option value="English">English</option>
                        <option value="Hinglish">Hinglish</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Ideal Post Length</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['short', 'medium', 'long'] as const).map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => handleUpdateWritingStyle({ post_length: len })}
                          className={`py-2 rounded-lg border text-xs font-medium capitalize cursor-pointer transition-all duration-150 ${
                            length === len 
                              ? 'bg-accent-blue/10 border-accent-blue text-accent-blue-bright shadow-glow-sm' 
                              : 'bg-bg-elevated border-border-subtle hover:border-border-default text-text-secondary'
                          }`}
                        >
                          {len}
                          <span className="block text-[8px] text-text-muted font-normal mt-0.5">
                            {len === 'short' && '< 80 words'}
                            {len === 'medium' && '100-150 words'}
                            {len === 'long' && '180-250 words'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-2 flex flex-col gap-3 pt-2">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated border border-border-subtle">
                      <div className="flex items-center gap-3">
                        <Smile className="w-4 h-4 text-[#f59e0b]" />
                        <div>
                          <p className="text-xs font-semibold text-text-primary">Enable Emojis</p>
                          <p className="text-[10px] text-text-muted font-normal">Use expressive emojis in generated posts.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUpdateWritingStyle({ emoji_enabled: !emojiEnabled })}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                          emojiEnabled ? 'bg-accent-emerald' : 'bg-border-strong'
                        }`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${emojiEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated border border-border-subtle">
                      <div className="flex items-center gap-3">
                        <Hash className="w-4 h-4 text-[#3b82f6]" />
                        <div>
                          <p className="text-xs font-semibold text-text-primary">Append Hashtags</p>
                          <p className="text-[10px] text-text-muted font-normal">Include relevant hashtags at the bottom.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUpdateWritingStyle({ hashtag_enabled: !hashtagEnabled })}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                          hashtagEnabled ? 'bg-accent-emerald' : 'bg-border-strong'
                        }`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${hashtagEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Card 3: User Preferences */}
          <UserPreferencesCard
            autoPublishEnabled={autoPublishEnabled}
            emailNotificationEnabled={emailNotificationEnabled}
            reviewWindowsHours={reviewWindowsHours}
            isLoadingPreferences={isLoadingPreferences}
            handleUpdatePreferences={handleUpdatePreferences}
          />

          {/* Card 4: Posting Scheduler (V2) */}
          <PostingSchedulerCard
            schedule={schedule}
            isLoadingSchedule={isLoadingSchedule}
            handleUpdateSchedule={handleUpdateSchedule}
          />
        </div>
      </div>

      {/* Security Section */}
      <div>
        <h2 className="text-xs font-semibold text-text-dim uppercase tracking-wider mb-3">Security</h2>
        <div className="space-y-4">

          {/* Password card — "Set Password" if no password, "Update Password" if they have one */}
          <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-text-primary">
                  {hasPassword ? 'Password' : 'Set Password'}
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  {hasPassword
                    ? 'Update your account password for email-based sign-in.'
                    : "You haven't set a password yet. Add one to enable email-based sign-in."}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard/settings/set-password')}
                className="h-8 px-2 shrink-0"
              >
                <Edit2 className="w-3.5 h-3.5 mr-1.5" /> {hasPassword ? 'Update Password' : 'Set Password'}
              </Button>
            </div>

            <div className="p-4 rounded-xl bg-bg-overlay border border-border-subtle flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue-bright shrink-0 mt-0.5">
                <Lock className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">Password Protection</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {hasPassword ? 'A secure password is set for this account.' : 'No password is set yet.'}
                </p>
              </div>
            </div>
          </div>

          {/* Two-Factor Auth */}
          {!user?.twoFactorEnabled ? (
            /* 2FA not set up yet → show setup prompt */
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold text-text-primary">Two-Factor Authentication</h3>
                  <p className="text-xs text-text-muted mt-0.5">Add an extra layer of security with a TOTP authenticator app like Google Authenticator or Authy.</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/dashboard/settings/2fa-setup')}
                  className="h-8 px-2 shrink-0"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Set Up 2FA
                </Button>
              </div>

              <div className="p-4 rounded-xl bg-bg-overlay border border-border-subtle flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-accent-amber/10 flex items-center justify-center text-accent-amber shrink-0 mt-0.5">
                  <ShieldOff className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">Two-Factor Auth Disabled</p>
                  <p className="text-xs text-text-secondary mt-0.5">Your account is currently protected by password/OAuth only.</p>
                </div>
              </div>
            </div>
          ) : (
            /* 2FA is enabled → show manage options */
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
              {/* Header row */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold text-text-primary">Two-Factor Authentication</h3>
                  <p className="text-xs text-text-muted mt-0.5">Your account is protected with two-factor authentication. You can generate fresh backup codes or disable 2FA below.</p>
                </div>
                <div className="text-xs font-semibold text-accent-emerald bg-accent-emerald/10 border border-accent-emerald/20 px-3 py-1 rounded-full flex items-center gap-1.5 h-8 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
                </div>
              </div>

              <div className="space-y-4">
                {/* Status Box */}
                <div className="p-4 rounded-xl bg-bg-overlay border border-border-subtle flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-accent-emerald/10 flex items-center justify-center text-accent-emerald shrink-0 mt-0.5">
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">Two-Factor Auth Active</p>
                    <p className="text-xs text-text-secondary mt-0.5">TOTP protection is active on this account.</p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="pt-4 border-t border-border-subtle flex items-center gap-3 flex-wrap">
                  {/* Generate new backup codes */}
                  <button
                    id="generate-backup-codes-btn"
                    onClick={() => setActiveAction('generate-backup')}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent-blue/5 border border-accent-blue/20 hover:bg-accent-blue/10 hover:border-accent-blue/35 text-accent-blue-bright text-xs font-medium transition-all duration-200 group"
                  >
                    <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                    Generate New Backup Codes
                  </button>

                  {/* Disable 2FA */}
                  <button
                    id="disable-2fa-btn"
                    onClick={() => setActiveAction('disable-2fa')}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent-red/5 border border-accent-red/20 hover:bg-accent-red/10 hover:border-accent-red/35 text-accent-red text-xs font-medium transition-all duration-200"
                  >
                    <ShieldOff className="w-3.5 h-3.5" />
                    Disable Two-Factor Auth
                  </button>
                </div>

                {/* Note about verification requirement */}
                <p className="text-[10px] text-text-dim mt-2 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 shrink-0" />
                  {hasPassword
                    ? "You'll be asked to confirm with your password before making changes."
                    : "Since you have no password, a one-time code will be sent to your email for verification."}
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
