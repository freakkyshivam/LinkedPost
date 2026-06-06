import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Hash, CalendarClock, Sparkles, Clock, ArrowUpRight,
  TrendingUp, Activity, Zap, Key, FileText, Linkedin, PenSquare,
  CheckCircle2, AlertCircle, Trash2, Send, Eye, ThumbsUp, MessageSquare
} from 'lucide-react';
import { dashboardService, type DashboardData } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postService } from '../services/postService';
import { extractErrorMessage } from '../services/api';
import { Spinner } from '../components/ui/Spinner';
import type { Topic, TopicSchedule, Post } from '../types';

/* ─── Stat Card ─── */
function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sublabel,
  delay,
  sparklinePath,
  colorName,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  sublabel?: string;
  delay?: string;
  sparklinePath?: string;
  colorName?: string;
}) {
  return (
    <div
      className={`animate-slide-up opacity-0 ${delay} bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 hover:border-border-default transition-all duration-300 group relative overflow-hidden`}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between mb-3 sm:mb-4 relative z-10">
        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </div>
        <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-text-dim group-hover:text-text-muted transition-colors" />
      </div>
      <div className="space-y-0.5 relative z-10">
        <div className="font-display text-xl sm:text-2xl font-bold text-text-primary">{value}</div>
        <div className="text-[11px] sm:text-xs text-text-muted">{label}</div>
        {sublabel && <div className="text-[10px] sm:text-[11px] text-text-dim mt-1 truncate">{sublabel}</div>}
      </div>
      {sparklinePath && colorName && (
        <div className="absolute bottom-1 right-2 w-16 h-8 opacity-10 group-hover:opacity-40 transition-opacity duration-300 pointer-events-none">
          <svg viewBox="0 0 100 30" className="w-full h-full">
            <path
              d={sparklinePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={colorName}
            />
          </svg>
        </div>
      )}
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
  const expired = isTopicExpired(topic.expiry_till);

  return (
    <div className={`flex items-center justify-between gap-2.5 p-3 bg-bg-surface border rounded-xl transition-all group ${
      expired 
        ? 'border-dashed border-border-subtle opacity-70 hover:opacity-95 hover:border-accent-amber/40 bg-bg-surface/50' 
        : 'border-border-subtle hover:border-border-default'
    }`}>
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border flex items-center justify-center shrink-0 ${
          expired 
            ? 'bg-bg-overlay border-border-subtle text-text-muted' 
            : colorClass
        }`}>
          <Hash className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className={`text-xs font-medium truncate ${expired ? 'text-text-secondary line-through' : 'text-text-primary'}`}>
              {topic.topic_name}
            </p>
            {expired && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium border bg-accent-amber/10 text-accent-amber border-accent-amber/20 shrink-0">
                Expired
              </span>
            )}
          </div>
          <p className="text-[10px] text-text-muted">{topic.post_count ?? 0} posts</p>
        </div>
      </div>

      {/* Access to schedule post */}
      <Link
        to={`/dashboard/scheduler?topicId=${topic.id}`}
        title={expired ? "Schedule post for this expired topic" : "Schedule post for this topic"}
        className={`w-7 h-7 flex items-center justify-center rounded-lg border transition-all shrink-0 ${
          expired 
            ? 'border-accent-amber/20 text-accent-amber hover:bg-accent-amber/10' 
            : 'border-border-subtle text-text-muted hover:text-accent-blue-bright hover:border-accent-blue/30 hover:bg-bg-overlay'
        }`}
      >
        <CalendarClock className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

/* ─── Dashboard Page ─── */
/* ─── Recent Post Item (Timeline) ─── */
function RecentPostItem({
  post,
  onPublish,
  onDelete,
  publishingId,
  deletingId,
}: {
  post: Post;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
  publishingId: string | null;
  deletingId: string | null;
}) {
  const isPublishing = publishingId === post.id;
  const isDeleting = deletingId === post.id;

  let StatusIcon = Clock;
  let statusColor = "text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20 animate-pulse-slow";
  if (post.status === 'posted') {
    StatusIcon = CheckCircle2;
    statusColor = "text-accent-emerald bg-accent-emerald/10 border-accent-emerald/20";
  } else if (post.status === 'failed') {
    StatusIcon = AlertCircle;
    statusColor = "text-accent-red bg-accent-red/10 border-accent-red/20";
  }

  const snippet = post.content.length > 90 ? `${post.content.slice(0, 90)}...` : post.content;

  return (
    <div className="flex gap-3 relative pb-4 group last:pb-1">
      {/* Timeline connector line */}
      <div className="absolute left-[13px] top-7 bottom-0 w-[1px] bg-border-subtle group-last:hidden" />

      {/* Timeline Indicator dot */}
      <div className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 z-10 ${statusColor}`}>
        <StatusIcon className="w-3.5 h-3.5" />
      </div>

      {/* Timeline Content */}
      <div className="flex-1 min-w-0 bg-bg-surface border border-border-subtle rounded-xl p-3 hover:border-border-default transition-all duration-150">
        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[10px] font-mono text-text-muted bg-bg-overlay px-1.5 py-0.5 rounded border border-border-subtle truncate">
              {post.topicName || 'Manual Post'}
            </span>
          </div>
          <span className="text-[10px] text-text-dim shrink-0">
            {formatTime(post.createdAt)}
          </span>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed line-clamp-2 pr-1">{snippet}</p>

        {/* Action buttons if not published */}
        {post.status !== 'posted' && (
          <div className="flex items-center gap-3 mt-2 pt-2 border-t border-border-subtle/50">
            <button
              onClick={() => onPublish(post.id)}
              disabled={isPublishing || isDeleting}
              className="text-[10px] font-medium text-accent-blue-bright hover:text-accent-blue transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              {isPublishing ? 'Publishing...' : <>
                <Send className="w-2.5 h-2.5" /> Publish Now
              </>}
            </button>
            <button
              onClick={() => onDelete(post.id)}
              disabled={isPublishing || isDeleting}
              className="text-[10px] font-medium text-text-muted hover:text-accent-red transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : <>
                <Trash2 className="w-2.5 h-2.5" /> Delete
              </>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Dashboard Page ─── */
export function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadDashboardData = (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    dashboardService.getDashboardData()
      .then(setData)
      .catch((err) => {
        console.error('Dashboard fetch error:', err);
        setData({
          totalTopics: 0,
          activeTopics: 0,
          totalSchedules: 0,
          activeSchedules: 0,
          totalPosts: 0,
          postedPosts: 0,
          failedPosts: 0,
          topics: [],
          schedules: [],
          recentPosts: [],
          apiKeys: null,
        });
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadDashboardData(true);
  }, []);

  const handleQuickPublish = async (id: string) => {
    setPublishingId(id);
    try {
      await postService.publishPost(id);
      toast('Post published successfully!', 'success');
      loadDashboardData();
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to publish post'), 'error');
    } finally {
      setPublishingId(null);
    }
  };

  const handleQuickDelete = async (id: string) => {
    if (!window.confirm('Delete this post?')) return;
    setDeletingId(id);
    try {
      await postService.deletePost(id);
      toast('Post deleted successfully', 'success');
      loadDashboardData();
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to delete post'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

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
    <div className="space-y-6 sm:space-y-8 max-w-5xl animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-text-muted text-[11px] sm:text-xs mb-1.5 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-text-primary">
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-xs sm:text-sm text-text-muted mt-1">Here's what's happening with your LinkedIn automation.</p>
      </div>

      {/* Onboarding Checklist / System Status Banner */}
      {(() => {
        const steps = [
          { label: 'Connect LinkedIn Profile', done: !!user?.isLinkedInConnected, link: '/dashboard/settings' },
          { label: 'Configure AI API Keys', done: !!data?.apiKeys?.hasKeys, link: '/dashboard/keys' },
          { label: 'Create Content Topic', done: data && data.totalTopics > 0, link: '/dashboard/topics' },
          { label: 'Schedule Auto Posting', done: data && data.totalSchedules > 0, link: '/dashboard/scheduler' },
        ];
        const doneCount = steps.filter(s => s.done).length;
        const percent = (doneCount / 4) * 100;
        const allDone = doneCount === 4;

        if (allDone) {
          return (
            <div className="bg-gradient-to-r from-accent-emerald/10 to-accent-blue/10 border border-accent-emerald/20 rounded-xl p-3 flex items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-emerald opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-emerald"></span>
                </span>
                <p className="text-xs font-semibold text-text-primary">
                  System Status: <span className="text-accent-emerald font-bold uppercase">Online</span>
                </p>
                <span className="text-[11px] text-text-muted hidden sm:inline">| Scheduler active & credentials configured.</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20">
                Fully Configured ✓
              </span>
            </div>
          );
        }

        return (
          <div className="bg-bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-text-primary">Complete Your Setup ({doneCount}/4)</h3>
                <p className="text-xs text-text-muted mt-0.5">Follow these steps to enable auto-posting and AI generation.</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-[#3b82f6]">{percent}% Complete</span>
                <div className="w-24 h-2 bg-bg-overlay border border-border-subtle rounded-full overflow-hidden">
                  <div className="h-full bg-accent-blue transition-all duration-500" style={{ width: `${percent}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {steps.map((step, idx) => (
                <Link
                  key={step.label}
                  to={step.link}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    step.done
                      ? 'bg-accent-emerald/5 border-accent-emerald/25 text-text-secondary opacity-80 hover:opacity-100'
                      : 'bg-bg-overlay border-border-subtle text-text-primary hover:border-accent-blue/30 hover:bg-bg-elevated'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                    step.done
                      ? 'bg-accent-emerald/20 border-accent-emerald/30 text-accent-emerald'
                      : 'bg-bg-base border-border-subtle text-text-muted'
                  }`}>
                    {step.done ? '✓' : <span className="text-[10px] font-bold">{idx + 1}</span>}
                  </div>
                  <span className={`text-xs font-medium ${step.done ? 'line-through text-text-muted' : ''}`}>
                    {step.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Active Topics"
          value={data?.activeTopics ?? 0}
          icon={Hash}
          color="bg-accent-blue/10 text-accent-blue-bright"
          sublabel={`${data?.totalTopics ?? 0} total`}
          delay="animate-delay-100"
          sparklinePath="M 0 25 Q 25 15 50 18 T 100 5"
          colorName="text-accent-blue-bright"
        />
        <StatCard
          label="Active Schedules"
          value={data?.activeSchedules ?? 0}
          icon={CalendarClock}
          color="bg-accent-emerald/10 text-accent-emerald"
          sublabel={`${data?.totalSchedules ?? 0} total`}
          delay="animate-delay-200"
          sparklinePath="M 0 15 Q 25 5 50 20 T 100 10"
          colorName="text-accent-emerald"
        />
        <StatCard
          label="Generated Posts"
          value={data?.totalPosts ?? 0}
          icon={FileText}
          color="bg-purple-500/10 text-purple-400"
          sublabel={`${data?.postedPosts ?? 0} published`}
          delay="animate-delay-300"
          sparklinePath="M 0 28 L 20 20 L 40 25 L 60 12 L 80 18 L 100 2"
          colorName="text-purple-400"
        />
        <StatCard
          label="Automation"
          value={data?.activeSchedules && data.activeSchedules > 0 ? 'Running' : 'Idle'}
          icon={Activity}
          color="bg-accent-amber/10 text-accent-amber"
          sublabel={data?.activeSchedules ? `${data.activeSchedules} active` : 'No active schedules'}
          delay="animate-delay-400"
          sparklinePath="M 0 15 L 20 15 L 30 5 L 40 25 L 50 15 L 100 15"
          colorName="text-accent-amber"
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
        <div className="animate-slide-up opacity-0 animate-delay-400" style={{ animationFillMode: 'forwards' }}>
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

      {/* New Activity & Health Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-5">
        {/* Recent Activity Log (Timeline) */}
        <div className="lg:col-span-3 animate-slide-up opacity-0" style={{ animationDelay: '460ms', animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">Recent Activity Log</h2>
            <Link
              to="/dashboard/posts"
              className="text-[11px] sm:text-xs text-accent-blue-bright hover:text-accent-blue transition-colors flex items-center gap-1"
            >
              All Posts <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 max-h-[350px] overflow-y-auto">
            {data && data.recentPosts.length > 0 ? (
              <div className="space-y-1">
                {data.recentPosts.map((post) => (
                  <RecentPostItem
                    key={post.id}
                    post={post}
                    onPublish={handleQuickPublish}
                    onDelete={handleQuickDelete}
                    publishingId={publishingId}
                    deletingId={deletingId}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-10 h-10 rounded-xl bg-bg-overlay border border-border-subtle flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-4 h-4 text-text-muted" />
                </div>
                <p className="text-xs font-medium text-text-secondary mb-1">No activity logged yet</p>
                <p className="text-[11px] text-text-muted">Your post queue will appear here once generated.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Health & Upcoming Queue */}
        <div className="lg:col-span-2 space-y-4 flex flex-col justify-start">
          {/* System Health Check Monitor */}
          <div className="animate-slide-up opacity-0" style={{ animationDelay: '480ms', animationFillMode: 'forwards' }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">System Integration Health</h2>
              <Link
                to="/dashboard/settings"
                className="text-[11px] sm:text-xs text-accent-blue-bright hover:text-accent-blue transition-colors flex items-center gap-1"
              >
                Settings <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 space-y-4">
              {/* LinkedIn Connection */}
              <div className="flex items-center justify-between gap-3 p-3 bg-bg-base/40 border border-border-subtle rounded-xl hover:border-border-default transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 border border-[#0A66C2]/20 flex items-center justify-center shrink-0">
                    <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-text-primary">LinkedIn API</p>
                    <p className="text-[10px] text-text-muted">Account authentication</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {user?.isLinkedInConnected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
                      Connected
                    </span>
                  ) : (
                    <Link
                      to="/dashboard/settings"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border bg-accent-red/10 text-accent-red border-accent-red/20 hover:bg-accent-red/20 transition-colors"
                    >
                      <AlertCircle className="w-2.5 h-2.5" />
                      Setup Required
                    </Link>
                  )}
                </div>
              </div>

              {/* AI Engine Status */}
              <div className="flex items-center justify-between gap-3 p-3 bg-bg-base/40 border border-border-subtle rounded-xl hover:border-border-default transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-accent-blue-bright" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-text-primary">AI Content Engine</p>
                    <p className="text-[10px] text-text-muted">Gemini / OpenAI API</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {data?.apiKeys?.hasKeys ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20 uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
                      {data.apiKeys.aiProvider || 'Active'}
                    </span>
                  ) : (
                    <Link
                      to="/dashboard/keys"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border bg-accent-amber/10 text-accent-amber border-accent-amber/20 hover:bg-accent-amber/20 transition-colors"
                    >
                      <Key className="w-2.5 h-2.5" />
                      Keys Missing
                    </Link>
                  )}
                </div>
              </div>

              {/* Automation Cron Status */}
              <div className="flex items-center justify-between gap-3 p-3 bg-bg-base/40 border border-border-subtle rounded-xl hover:border-border-default transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-text-primary">Scheduler Engine</p>
                    <p className="text-[10px] text-text-muted">Cron posting queue</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {data?.activeSchedules && data.activeSchedules > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
                      Active ({data.activeSchedules} active)
                    </span>
                  ) : (
                    <Link
                      to="/dashboard/scheduler"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border bg-bg-overlay text-text-muted border-border-subtle hover:bg-bg-elevated transition-colors"
                    >
                      <Clock className="w-2.5 h-2.5" />
                      Idle
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Queue & Scheduler Countdown */}
          {(() => {
            const activeSchedules = data?.schedules.filter(s => s.isActive) || [];
            if (activeSchedules.length === 0) return null;

            const upcomingEvents = activeSchedules.map(s => {
              const nextRun = getNextRunTime(s);
              return {
                schedule: s,
                nextRun,
              };
            }).sort((a, b) => a.nextRun.getTime() - b.nextRun.getTime());

            return (
              <div className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 space-y-3 animate-slide-up opacity-0" style={{ animationDelay: '495ms', animationFillMode: 'forwards' }}>
                <div className="flex items-center justify-between">
                  <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">Next Scheduled Generations</h2>
                  <span className="text-[10px] font-mono text-accent-cyan bg-accent-cyan/10 border border-accent-cyan/20 px-2 py-0.5 rounded-full uppercase">
                    Queue Active
                  </span>
                </div>

                <div className="space-y-2.5">
                  {upcomingEvents.slice(0, 2).map((event) => {
                    const timeStr = `${String(event.schedule.hour).padStart(2, '0')}:${String(event.schedule.minute).padStart(2, '0')}`;
                    return (
                      <div key={event.schedule.id} className="flex items-center justify-between gap-3 p-3 bg-bg-base/40 border border-border-subtle rounded-xl hover:border-border-default transition-all group animate-fade-in">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center shrink-0">
                            <CalendarClock className="w-4 h-4 text-accent-cyan" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-text-primary truncate">{event.schedule.topicName}</p>
                            <p className="text-[10px] text-text-muted mt-0.5">
                              {event.nextRun.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {timeStr}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="text-[11px] font-mono font-medium text-accent-blue-bright">
                            {formatRemainingTime(event.nextRun)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* V2 Performance Analytics Chart & Stats */}
      <div className="bg-bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-6 animate-slide-up opacity-0" style={{ animationDelay: '450ms', animationFillMode: 'forwards' }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle/50 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent-cyan animate-pulse" />
              Post Performance Analytics (V2)
            </h3>
            <p className="text-[11px] text-text-muted mt-0.5">Aggregate views, reach trends, and click-through performance</p>
          </div>
          <div className="flex items-center gap-1.5 p-1 bg-bg-elevated border border-border-subtle rounded-lg text-[10px] text-text-muted self-start sm:self-auto select-none">
            <span className="px-2 py-0.5 rounded bg-accent-blue/15 border border-accent-blue/20 text-accent-blue-bright font-bold">7D</span>
            <span className="px-2 py-0.5 rounded hover:text-text-primary cursor-pointer">30D</span>
            <span className="px-2 py-0.5 rounded hover:text-text-primary cursor-pointer">All Time</span>
          </div>
        </div>

        {/* Analytics mini cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Impressions', value: '18,420', change: '+14.2%', icon: <Eye className="w-3.5 h-3.5 text-accent-blue-bright" /> },
            { label: 'Total Reactions', value: '942', change: '+8.6%', icon: <ThumbsUp className="w-3.5 h-3.5 text-accent-emerald" /> },
            { label: 'Comments / Replies', value: '148', change: '+22.4%', icon: <MessageSquare className="w-3.5 h-3.5 text-purple-400" /> },
            { label: 'Avg Engagement Rate', value: '5.9%', change: '+3.1%', icon: <TrendingUp className="w-3.5 h-3.5 text-accent-cyan" /> },
          ].map((stat, i) => (
            <div key={i} className="bg-bg-elevated/40 border border-border-subtle/55 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider">{stat.label}</span>
                {stat.icon}
              </div>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-base font-bold text-text-primary font-mono">{stat.value}</span>
                <span className="text-[9px] font-semibold text-accent-emerald">{stat.change}</span>
              </div>
            </div>
          ))}
        </div>

        {/* SVG Area Chart */}
        <div className="bg-bg-elevated/20 border border-border-subtle/40 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3 text-[10px] text-text-dim uppercase font-bold tracking-wider">
            <span>Impressions Trend</span>
            <span className="text-accent-blue-bright font-mono">Mon - Sun</span>
          </div>
          <div className="relative h-44 w-full">
            <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              <line x1="0" y1="30" x2="500" y2="30" stroke="#1e2d3d" strokeWidth="0.5" strokeDasharray="3 3" />
              <line x1="0" y1="75" x2="500" y2="75" stroke="#1e2d3d" strokeWidth="0.5" strokeDasharray="3 3" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="#1e2d3d" strokeWidth="0.5" strokeDasharray="3 3" />
              
              <path
                d="M 0 130 Q 80 90, 166 110 T 332 50 T 500 20 L 500 150 L 0 150 Z"
                fill="url(#chartGlow)"
              />
              <path
                d="M 0 130 Q 80 90, 166 110 T 332 50 T 500 20"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="332" cy="50" r="5" fill="#06b6d4" stroke="#080c12" strokeWidth="2" />
            </svg>
            <div className="absolute top-6 left-[62%] -translate-x-1/2 bg-bg-surface border border-border-default px-2 py-1 rounded-lg shadow-xl text-[9px] font-mono text-text-primary z-10 pointer-events-none">
              <span className="text-text-muted">Fri:</span> 2,940 views
            </div>
          </div>
          <div className="flex justify-between text-[9px] font-mono text-text-dim mt-2 px-1">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>
        </div>

        {/* Top Performing Posts */}
        <div className="space-y-2.5">
          <div className="text-[10px] text-text-muted uppercase font-bold tracking-wider px-1">Top Performing Posts (V2)</div>
          <div className="border border-border-subtle rounded-xl overflow-hidden divide-y divide-border-subtle/50">
            {[
              { text: "💡 Why learning TypeScript generics will pay off in 2026...", topic: "Dev Tips", views: "4.1K", eng: "6.8%" },
              { text: "🚀 AI agents are changing developer workflows. Here's how to adapt...", topic: "AI & Tech", views: "3.8K", eng: "6.2%" },
              { text: "🔥 Building in public is the best networking hack ever...", topic: "Growth", views: "2.4K", eng: "4.9%" },
            ].map((p, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 hover:bg-bg-elevated/40 transition-colors gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-text-primary truncate">{p.text}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] text-accent-blue-bright bg-accent-blue/10 px-1.5 py-0.2 rounded font-semibold">{p.topic}</span>
                    <span className="text-[9px] text-text-dim">Published</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 text-right font-mono text-[10px]">
                  <div>
                    <p className="text-text-secondary font-bold">{p.views}</p>
                    <p className="text-[8px] text-text-dim">Views</p>
                  </div>
                  <div>
                    <p className="text-accent-cyan font-bold">{p.eng}</p>
                    <p className="text-[8px] text-text-dim">Eng.</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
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

function formatTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 0) {
    const absDiff = Math.abs(diff);
    const hours = Math.floor(absDiff / 3600000);
    const days = Math.floor(absDiff / 86400000);
    if (hours < 24) return `in ${hours}h`;
    return `in ${days}d`;
  }

  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isTopicExpired(expiryDateStr: string): boolean {
  if (!expiryDateStr) return false;
  const expiry = new Date(expiryDateStr);
  const now = new Date();
  expiry.setHours(23, 59, 59, 999);
  return expiry.getTime() < now.getTime();
}

function getNextRunTime(schedule: TopicSchedule): Date {
  const now = new Date();
  const next = new Date();
  next.setHours(schedule.hour, schedule.minute, 0, 0);

  // If the time today has already passed, start checking tomorrow
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }

  if (schedule.schedule_option === 'weekdays') {
    while (next.getDay() === 0 || next.getDay() === 6) {
      next.setDate(next.getDate() + 1);
    }
  } else if (schedule.schedule_option === 'weekly') {
    // assume weekly schedule fires weekly from today
  }

  return next;
}

function formatRemainingTime(targetDate: Date): string {
  const diff = targetDate.getTime() - new Date().getTime();
  if (diff <= 0) return "Starting now...";

  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `in ${days}d ${hours % 24}h`;
  }
  if (hours > 0) {
    return `in ${hours}h ${minutes}m`;
  }
  return `in ${minutes}m`;
}
