import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Hash, CalendarClock, Sparkles, Clock, ArrowUpRight,
  TrendingUp, Activity, Zap, Key, FileText, Linkedin, PenSquare
} from 'lucide-react';
import { dashboardService, type DashboardData } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui/Spinner';
import type { Topic, TopicSchedule } from '../types';

/* ─── Stat Card ─── */
function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sublabel,
  delay,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  sublabel?: string;
  delay?: string;
}) {
  return (
    <div
      className={`animate-slide-up opacity-0 ${delay} bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 hover:border-border-default transition-all duration-200 group`}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between mb-3 sm:mb-4">
        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </div>
        <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-text-dim group-hover:text-text-muted transition-colors" />
      </div>
      <div className="space-y-0.5">
        <div className="font-display text-xl sm:text-2xl font-bold text-text-primary">{value}</div>
        <div className="text-[11px] sm:text-xs text-text-muted">{label}</div>
        {sublabel && <div className="text-[10px] sm:text-[11px] text-text-dim mt-1 truncate">{sublabel}</div>}
      </div>
    </div>
  );
}

/* ─── Schedule Preview Card ─── */
function SchedulePreviewCard({ schedule }: { schedule: TopicSchedule }) {
  const timeStr = `${String(schedule.hour).padStart(2, '0')}:${String(schedule.minute).padStart(2, '0')}`;
  const SCHEDULE_LABELS: Record<string, string> = {
    daily: 'Daily',
    every_2_days: 'Every 2 Days',
    weekly: 'Weekly',
    weekdays: 'Weekdays',
  };

  return (
    <div className="flex items-start gap-3 p-3 sm:p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-border-default transition-all">
      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 ${schedule.isActive ? 'bg-accent-emerald/10 text-accent-emerald' : 'bg-bg-overlay text-text-muted'}`}>
        <CalendarClock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="text-xs font-medium text-text-secondary truncate">{schedule.topicName}</span>
          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${schedule.isActive ? 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20' : 'bg-bg-overlay text-text-muted border-border-subtle'}`}>
            <span className={`w-1 h-1 rounded-full ${schedule.isActive ? 'bg-accent-emerald' : 'bg-text-muted'}`} />
            {schedule.isActive ? 'Active' : 'Paused'}
          </span>
        </div>
        <p className="text-[11px] sm:text-xs text-text-muted">
          {SCHEDULE_LABELS[schedule.schedule_option] || schedule.schedule_option} at {timeStr}
        </p>
      </div>
    </div>
  );
}

/* ─── Topic Chip ─── */
function TopicChip({ topic, colorClass }: { topic: Topic; colorClass: string }) {
  return (
    <div className="flex items-center gap-2.5 p-3 bg-bg-surface border border-border-subtle rounded-xl hover:border-border-default transition-all">
      <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border flex items-center justify-center shrink-0 ${colorClass}`}>
        <Hash className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-text-primary truncate">{topic.topic_name}</p>
        <p className="text-[10px] text-text-muted">{topic.post_count ?? 0} posts</p>
      </div>
    </div>
  );
}

/* ─── Dashboard Page ─── */
export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dashboardService.getDashboardData()
      .then(setData)
      .catch((err) => {
        console.error('Dashboard fetch error:', err);
        setData({
          totalTopics: 0,
          totalSchedules: 0,
          activeSchedules: 0,
          totalPosts: 0,
          postedPosts: 0,
          failedPosts: 0,
          topics: [],
          schedules: [],
        });
      })
      .finally(() => setIsLoading(false));
  }, []);

  const greeting = getGreeting();
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" className="text-accent-blue/40" />
      </div>
    );
  }

  const topicColors = [
    'bg-accent-blue/10 text-accent-blue-bright border-accent-blue/20',
    'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20',
    'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20',
    'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
    'bg-purple-500/10 text-purple-400 border-purple-500/20',
  ];

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-2 text-text-muted text-[11px] sm:text-xs mb-1.5 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-text-primary">
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-xs sm:text-sm text-text-muted mt-1">Here's what's happening with your LinkedIn automation.</p>
      </div>

      {/* Alert if LinkedIn not connected */}
      {!user?.isLinkedInConnected && (
        <div className="animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#0A66C2]/5 border border-[#0A66C2]/20 rounded-xl" style={{ animationDelay: '50ms' }}>
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 flex items-center justify-center shrink-0 border border-[#0A66C2]/20">
              <Linkedin className="w-4 h-4 text-[#0A66C2]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0A66C2]">Connect your LinkedIn Account</p>
              <p className="text-xs text-text-muted mt-0.5">LinkedIn integration is required for publishing automated posts.</p>
            </div>
          </div>
          <Link
            to="/dashboard/settings"
            className="text-xs font-medium bg-[#0A66C2] hover:bg-[#004182] text-white px-4 py-2 rounded-lg transition-colors text-center shrink-0 border-none"
          >
            Connect LinkedIn
          </Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Topics"
          value={data?.totalTopics ?? 0}
          icon={Hash}
          color="bg-accent-blue/10 text-accent-blue-bright"
          sublabel="Content categories"
          delay="animate-delay-100"
        />
        <StatCard
          label="Active Schedules"
          value={data?.activeSchedules ?? 0}
          icon={CalendarClock}
          color="bg-accent-emerald/10 text-accent-emerald"
          sublabel={`${data?.totalSchedules ?? 0} total`}
          delay="animate-delay-200"
        />
        <StatCard
          label="Generated Posts"
          value={data?.totalPosts ?? 0}
          icon={FileText}
          color="bg-purple-500/10 text-purple-400"
          sublabel={`${data?.postedPosts ?? 0} published`}
          delay="animate-delay-300"
        />
        <StatCard
          label="Automation"
          value={data?.activeSchedules && data.activeSchedules > 0 ? 'Running' : 'Idle'}
          icon={Activity}
          color="bg-accent-amber/10 text-accent-amber"
          sublabel={data?.activeSchedules ? `${data.activeSchedules} active` : 'No active schedules'}
          delay="animate-delay-400"
        />
      </div>

      {/* Content Grid — Topics + Schedules side by side on desktop, stacked on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Recent Topics */}
        <div className="animate-slide-up opacity-0 animate-delay-400" style={{ animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">Your Topics</h2>
            <Link
              to="/dashboard/topics"
              className="text-[11px] sm:text-xs text-accent-blue-bright hover:text-accent-blue transition-colors flex items-center gap-1"
            >
              Manage <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {data && data.topics.length > 0 ? (
            <div className="grid gap-2">
              {data.topics.slice(0, 5).map((topic, i) => (
                <TopicChip key={topic.id} topic={topic} colorClass={topicColors[i % topicColors.length]} />
              ))}
              {data.topics.length > 5 && (
                <Link
                  to="/dashboard/topics"
                  className="text-center text-[11px] text-text-muted hover:text-text-secondary py-2 transition-colors"
                >
                  +{data.topics.length - 5} more topics
                </Link>
              )}
            </div>
          ) : (
            <div className="bg-bg-surface border border-border-subtle rounded-xl p-6 sm:p-8 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-bg-overlay border border-border-subtle flex items-center justify-center mx-auto mb-3">
                <Hash className="w-4 h-4 sm:w-5 sm:h-5 text-text-muted" />
              </div>
              <p className="text-xs font-medium text-text-secondary mb-1">No topics yet</p>
              <p className="text-[11px] text-text-muted">Add topics to start generating content.</p>
            </div>
          )}
        </div>

        {/* Active Schedules */}
        <div className="animate-slide-up opacity-0" style={{ animationDelay: '450ms', animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">Schedules</h2>
            <Link
              to="/dashboard/scheduler"
              className="text-[11px] sm:text-xs text-accent-blue-bright hover:text-accent-blue transition-colors flex items-center gap-1"
            >
              Manage <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {data && data.schedules.length > 0 ? (
            <div className="grid gap-2">
              {data.schedules.slice(0, 5).map((schedule) => (
                <SchedulePreviewCard key={schedule.id} schedule={schedule} />
              ))}
              {data.schedules.length > 5 && (
                <Link
                  to="/dashboard/scheduler"
                  className="text-center text-[11px] text-text-muted hover:text-text-secondary py-2 transition-colors"
                >
                  +{data.schedules.length - 5} more schedules
                </Link>
              )}
            </div>
          ) : (
            <div className="bg-bg-surface border border-border-subtle rounded-xl p-6 sm:p-8 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-bg-overlay border border-border-subtle flex items-center justify-center mx-auto mb-3">
                <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5 text-text-muted" />
              </div>
              <p className="text-xs font-medium text-text-secondary mb-1">No schedules yet</p>
              <p className="text-[11px] text-text-muted">Create a schedule to automate posting.</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-slide-up opacity-0" style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}>
        <Link
          to="/dashboard/topics"
          className="group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-accent-blue/30 hover:bg-bg-elevated transition-all duration-200"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center group-hover:border-accent-blue/40 transition-colors shrink-0">
            <Hash className="w-4 h-4 sm:w-5 sm:h-5 text-accent-blue-bright" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-text-primary">Manage Topics</p>
            <p className="text-[10px] sm:text-xs text-text-muted">Add content categories</p>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-text-dim group-hover:text-accent-blue-bright transition-colors shrink-0" />
        </Link>

        <Link
          to="/dashboard/scheduler"
          className="group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-accent-emerald/30 hover:bg-bg-elevated transition-all duration-200"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center group-hover:border-accent-emerald/40 transition-colors shrink-0">
            <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5 text-accent-emerald" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-text-primary">Scheduler</p>
            <p className="text-[10px] sm:text-xs text-text-muted">Automate post timing</p>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-text-dim group-hover:text-accent-emerald transition-colors shrink-0" />
        </Link>

        <Link
          to="/dashboard/keys"
          className="group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-accent-cyan/30 hover:bg-bg-elevated transition-all duration-200"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center group-hover:border-accent-cyan/40 transition-colors shrink-0">
            <Key className="w-4 h-4 sm:w-5 sm:h-5 text-accent-cyan" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-text-primary">API Keys</p>
            <p className="text-[10px] sm:text-xs text-text-muted">Configure credentials</p>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-text-dim group-hover:text-accent-cyan transition-colors shrink-0" />
        </Link>

        <Link
          to="/dashboard/compose"
          className="group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-purple-500/30 hover:bg-bg-elevated transition-all duration-200"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center group-hover:border-purple-500/40 transition-colors shrink-0">
            <PenSquare className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-text-primary">Compose Post</p>
            <p className="text-[10px] sm:text-xs text-text-muted">Write &amp; publish manually</p>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-text-dim group-hover:text-purple-400 transition-colors shrink-0" />
        </Link>
      </div>
    </div>
  );
}

/* ─── Helpers ─── */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
