import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hash, FileText, Sparkles, Clock, ArrowUpRight, TrendingUp } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import type { DashboardStats, PostStatus } from '../types';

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
      className={`animate-slide-up opacity-0 ${delay} bg-bg-surface border border-border-subtle rounded-xl p-5 hover:border-border-default transition-all duration-200 group`}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <TrendingUp className="w-3.5 h-3.5 text-text-dim group-hover:text-text-muted transition-colors" />
      </div>
      <div className="space-y-0.5">
        <div className="font-display text-2xl font-bold text-text-primary">{value}</div>
        <div className="text-xs text-text-muted">{label}</div>
        {sublabel && <div className="text-[11px] text-text-dim mt-1">{sublabel}</div>}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dashboardService.getStats()
      .then(setStats)
      .catch(() => {
        // Use mock data for demo
        setStats({
          totalTopics: 8,
          totalPosts: 47,
          lastGeneratedPost: {
            id: '1',
            topicId: 't1',
            topicName: 'AI Trends',
            content: '🚀 The future of AI is here. In 2024, we\'ve seen unprecedented growth in generative AI adoption across industries...',
            status: 'posted',
            postedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
          },
          nextScheduledPost: {
            id: '2',
            topicId: 't2',
            topicName: 'Leadership',
            content: '5 habits of highly effective remote leaders...',
            status: 'pending',
            scheduledAt: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
          },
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

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-2 text-text-muted text-xs mb-1.5 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <h1 className="font-display text-2xl font-bold text-text-primary">
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-sm text-text-muted mt-1">Here's what's happening with your LinkedIn automation.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Topics"
          value={stats?.totalTopics ?? 0}
          icon={Hash}
          color="bg-accent-blue/10 text-accent-blue-bright"
          sublabel="Active categories"
          delay="animate-delay-100"
        />
        <StatCard
          label="Total Posts"
          value={stats?.totalPosts ?? 0}
          icon={FileText}
          color="bg-accent-cyan/10 text-accent-cyan"
          sublabel="All time"
          delay="animate-delay-200"
        />
        <StatCard
          label="Last Generated"
          value={stats?.lastGeneratedPost ? formatRelativeTime(stats.lastGeneratedPost.postedAt ?? stats.lastGeneratedPost.createdAt) : '—'}
          icon={Sparkles}
          color="bg-accent-emerald/10 text-accent-emerald"
          sublabel={stats?.lastGeneratedPost?.topicName}
          delay="animate-delay-300"
        />
        <StatCard
          label="Next Scheduled"
          value={stats?.nextScheduledPost ? formatRelativeTime(stats.nextScheduledPost.scheduledAt ?? '') : '—'}
          icon={Clock}
          color="bg-accent-amber/10 text-accent-amber"
          sublabel={stats?.nextScheduledPost?.topicName}
          delay="animate-delay-400"
        />
      </div>

      {/* Recent posts */}
      <div className="space-y-3 animate-slide-up opacity-0 animate-delay-400" style={{ animationFillMode: 'forwards' }}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-secondary">Recent Activity</h2>
          <Link
            to="/dashboard/posts"
            className="text-xs text-accent-blue-bright hover:text-accent-blue transition-colors flex items-center gap-1"
          >
            View all <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="space-y-2">
          {stats?.lastGeneratedPost && (
            <PostPreviewCard
              topicName={stats.lastGeneratedPost.topicName}
              content={stats.lastGeneratedPost.content}
              status={stats.lastGeneratedPost.status}
              time={stats.lastGeneratedPost.postedAt ?? stats.lastGeneratedPost.createdAt}
            />
          )}
          {stats?.nextScheduledPost && (
            <PostPreviewCard
              topicName={stats.nextScheduledPost.topicName}
              content={stats.nextScheduledPost.content}
              status={stats.nextScheduledPost.status}
              time={stats.nextScheduledPost.scheduledAt ?? stats.nextScheduledPost.createdAt}
            />
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-slide-up opacity-0" style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}>
        <Link
          to="/dashboard/topics"
          className="group flex items-center gap-4 p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-accent-blue/30 hover:bg-bg-elevated transition-all duration-200"
        >
          <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center group-hover:border-accent-blue/40 transition-colors">
            <Hash className="w-5 h-5 text-accent-blue-bright" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">Manage Topics</p>
            <p className="text-xs text-text-muted">Add new content categories</p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-text-dim group-hover:text-accent-blue-bright transition-colors" />
        </Link>

        <Link
          to="/dashboard/keys"
          className="group flex items-center gap-4 p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-accent-cyan/30 hover:bg-bg-elevated transition-all duration-200"
        >
          <div className="w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center group-hover:border-accent-cyan/40 transition-colors">
            <Sparkles className="w-5 h-5 text-accent-cyan" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">Configure AI</p>
            <p className="text-xs text-text-muted">Set up API keys and provider</p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-text-dim group-hover:text-accent-cyan transition-colors" />
        </Link>
      </div>
    </div>
  );
}

function PostPreviewCard({
  topicName,
  content,
  status,
  time,
}: {
  topicName: string;
  content: string;
  status: PostStatus;
  time: string;
}) {
  return (
    <div className="flex items-start gap-3 p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-border-default transition-all">
      <div className="w-1.5 h-1.5 rounded-full bg-accent-blue mt-2 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-text-secondary">{topicName}</span>
          <Badge variant={status}>{status}</Badge>
        </div>
        <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">{content}</p>
      </div>
      <span className="text-[11px] text-text-dim shrink-0 mt-0.5">{formatRelativeTime(time)}</span>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatRelativeTime(dateStr: string) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const absDiff = Math.abs(diff);
  const mins = Math.floor(absDiff / 60000);
  const hours = Math.floor(absDiff / 3600000);
  const days = Math.floor(absDiff / 86400000);

  if (diff < 0) {
    if (mins < 60) return `in ${mins}m`;
    if (hours < 24) return `in ${hours}h`;
    return `in ${days}d`;
  }
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}
