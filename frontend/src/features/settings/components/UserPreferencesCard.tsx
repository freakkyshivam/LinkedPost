import { Loader2, Zap, Mail } from 'lucide-react';

interface UserPreferencesCardProps {
  autoPublishEnabled: boolean;
  emailNotificationEnabled: boolean;
  reviewWindowsHours: number;
  isLoadingPreferences: boolean;
  handleUpdatePreferences: (updates: {
    auto_publish_enabled?: boolean;
    email_notification_enabled?: boolean;
    review_windows_hours?: number;
  }) => Promise<void>;
}

export function UserPreferencesCard({
  autoPublishEnabled,
  emailNotificationEnabled,
  reviewWindowsHours,
  isLoadingPreferences,
  handleUpdatePreferences,
}: UserPreferencesCardProps) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-text-primary">User Preferences</h3>
        <p className="text-xs text-text-muted mt-0.5">Configure review windows, automatic publishing, and email delivery. Updates are saved automatically.</p>
      </div>

      {isLoadingPreferences ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="w-6 h-6 text-accent-blue animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4">
            
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Review Window Hours</label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {[1, 3, 6, 12, 24, 48, 72].map((hours) => (
                  <button
                    key={hours}
                    type="button"
                    onClick={() => handleUpdatePreferences({ review_windows_hours: hours })}
                    className={`py-2 rounded-lg border text-xs font-medium cursor-pointer transition-all duration-150 ${
                      reviewWindowsHours === hours
                        ? 'bg-accent-blue/10 border-accent-blue text-accent-blue-bright shadow-glow-sm'
                        : 'bg-bg-elevated border-border-subtle hover:border-border-default text-text-secondary'
                    }`}
                  >
                    {hours}h
                  </button>
                ))}
              </div>
              <span className="block text-[10px] text-text-muted font-normal mt-1.5">
                Duration generated draft posts stay in queue for edit/review.
              </span>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              {/* Auto Publish Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated border border-border-subtle">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue-bright shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-text-primary">Auto Publish posts</p>
                    <p className="text-[10px] text-text-muted font-normal">If enabled, posts are published automatically after the manual review window expires. Otherwise, they are archived after the review window completes.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleUpdatePreferences({ auto_publish_enabled: !autoPublishEnabled })}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    autoPublishEnabled ? 'bg-accent-emerald' : 'bg-border-strong'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${autoPublishEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Email Notification Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated border border-border-subtle">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 flex items-center justify-center text-accent-cyan shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-text-primary">Email Notifications</p>
                    <p className="text-[10px] text-text-muted font-normal">Receive success, failure, and queue notifications via email.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleUpdatePreferences({ email_notification_enabled: !emailNotificationEnabled })}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    emailNotificationEnabled ? 'bg-accent-emerald' : 'bg-border-strong'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${emailNotificationEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
