import { Clock, ChevronDown, Loader2 } from 'lucide-react';

interface PostingSchedulerCardProps {
  schedule: {
    frequency?: string;
    hour?: number;
    minute?: number;
    timezone?: string;
    is_active?: boolean;
    last_run_at?: string | null;
    next_run_at?: string | null;
  } | null;
  isLoadingSchedule: boolean;
  handleUpdateSchedule: (updates: {
    frequency?: string;
    hour?: number;
    minute?: number;
    timezone?: string;
    is_active?: boolean;
  }) => Promise<void>;
}

export function PostingSchedulerCard({
  schedule,
  isLoadingSchedule,
  handleUpdateSchedule,
}: PostingSchedulerCardProps) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">Draft Generation &amp; Review Scheduler</h3>
          <p className="text-xs text-text-muted mt-0.5">Control the frequency and timing of your automated post draft generations and review email dispatches.</p>
        </div>
      </div>

      {isLoadingSchedule ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="w-5 h-5 text-accent-blue-bright animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Active Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-bg-base/40 border border-border-subtle rounded-xl hover:border-border-default transition-all">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-text-primary">Active Scheduler Status</p>
                <p className="text-[10px] text-text-muted font-normal">Enable automatic draft generation and review email alerts based on your Career Persona.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleUpdateSchedule({ is_active: !schedule?.is_active })}
              className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                schedule?.is_active ? 'bg-accent-emerald' : 'bg-border-strong'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${schedule?.is_active ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Only show schedule details if active */}
          {schedule?.is_active && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-bg-base/20 border border-border-subtle rounded-xl">
                {/* Frequency */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-text-dim uppercase tracking-wider">Frequency</label>
                  <div className="relative">
                    <select
                      value={schedule?.frequency || 'daily'}
                      onChange={(e) => handleUpdateSchedule({ frequency: e.target.value })}
                      className="w-full text-xs text-text-secondary bg-bg-surface border border-border-subtle rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent-blue/50 cursor-pointer appearance-none"
                    >
                      <option value="daily">Daily</option>
                      <option value="every_2_days">Every 2 Days</option>
                      <option value="weekly">Weekly</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                  </div>
                </div>

                {/* Time (Hour/Minute) */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-text-dim uppercase tracking-wider">Draft Generation Time (24h)</label>
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <select
                        value={schedule?.hour !== undefined ? schedule.hour : 18}
                        onChange={(e) => handleUpdateSchedule({ hour: Number(e.target.value) })}
                        className="w-full text-xs text-text-secondary bg-bg-surface border border-border-subtle rounded-lg px-2 py-1.5 focus:outline-none focus:border-accent-blue/50 cursor-pointer appearance-none text-center"
                      >
                        {Array.from({ length: 24 }).map((_, h) => (
                          <option key={h} value={h}>{String(h).padStart(2, '0')}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
                    </div>
                    <span className="text-text-muted font-bold">:</span>
                    <div className="relative flex-1">
                      <select
                        value={schedule?.minute !== undefined ? schedule.minute : 0}
                        onChange={(e) => handleUpdateSchedule({ minute: Number(e.target.value) })}
                        className="w-full text-xs text-text-secondary bg-bg-surface border border-border-subtle rounded-lg px-2 py-1.5 focus:outline-none focus:border-accent-blue/50 cursor-pointer appearance-none text-center"
                      >
                        {Array.from({ length: 60 }).map((_, m) => (
                          <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Timezone */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-text-dim uppercase tracking-wider">Timezone</label>
                  <div className="relative">
                    <select
                      value={schedule?.timezone || 'Asia/Kolkata'}
                      onChange={(e) => handleUpdateSchedule({ timezone: e.target.value })}
                      className="w-full text-xs text-text-secondary bg-bg-surface border border-border-subtle rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent-blue/50 cursor-pointer appearance-none"
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York (EST)</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                      <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Schedule Run Times Display */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-bg-base/40 border border-border-subtle rounded-xl text-xs">
                <div className="flex flex-col gap-1">
                  <span className="text-text-muted font-medium">Last Draft Generation &amp; Review Email:</span>
                  <span className="text-text-secondary font-semibold">
                    {schedule?.last_run_at 
                      ? new Date(schedule.last_run_at).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
                      : 'Never run'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-text-muted font-medium">Next Scheduled Draft Generation &amp; Review Email:</span>
                  <span className="text-accent-blue-bright font-semibold">
                    {schedule?.next_run_at 
                      ? new Date(schedule.next_run_at).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
                      : 'Not scheduled'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
