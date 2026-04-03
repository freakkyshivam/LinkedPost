import { useEffect, useState } from 'react';
import { FileText, Calendar, Hash } from 'lucide-react';
import { postService } from '../services/postService';
import { Badge } from '../components/ui/Badge';
import { Spinner, EmptyState } from '../components/ui/Spinner';
import type { Post, PostStatus } from '../types';

const mockPosts: Post[] = [
  {
    id: '1',
    topicId: 't1',
    topicName: 'AI & Machine Learning',
    content: '🤖 The AI revolution isn\'t coming — it\'s already here. In the last 12 months, we\'ve seen generative AI move from labs to boardrooms. Here\'s what every professional needs to know about staying relevant:\n\n1. Learn to prompt effectively\n2. Understand AI limitations\n3. Focus on uniquely human skills\n\nThe professionals who thrive won\'t be replaced by AI — they\'ll be the ones working alongside it. What\'s your take? #AI #FutureOfWork',
    status: 'posted',
    postedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    topicId: 't2',
    topicName: 'Leadership',
    content: '💡 5 counterintuitive leadership lessons I learned the hard way:\n\n1. Vulnerability builds trust faster than confidence\n2. Saying "I don\'t know" is a superpower\n3. Your job is to remove blockers, not add them\n4. Recognition > compensation for retention\n5. Culture eats strategy for breakfast (and lunch)\n\nWhich one resonates most with you?',
    status: 'pending',
    scheduledAt: new Date(Date.now() + 4 * 3600000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    topicId: 't3',
    topicName: 'Career Development',
    content: 'Your network is your net worth — but not in the way most people think...',
    status: 'failed',
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
  {
    id: '4',
    topicId: 't1',
    topicName: 'AI & Machine Learning',
    content: '🚀 Just tested Claude\'s new capabilities and I\'m blown away. Here\'s a breakdown of what changed...',
    status: 'posted',
    postedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    topicId: 't4',
    topicName: 'Product Management',
    content: 'The biggest PM mistake I see? Building features nobody asked for. Here\'s how to actually validate ideas before writing a single line of code...',
    status: 'posted',
    postedAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    createdAt: new Date().toISOString(),
  },
];

const statusFilters: Array<{ label: string; value: PostStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Posted', value: 'posted' },
  { label: 'Pending', value: 'pending' },
  { label: 'Failed', value: 'failed' },
];

export function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<PostStatus | 'all'>('all');

  useEffect(() => {
    postService.getPosts()
      .then(setPosts)
      .catch(() => setPosts(mockPosts))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = filter === 'all' ? posts : posts.filter(p => p.status === filter);

  const counts = {
    all: posts.length,
    posted: posts.filter(p => p.status === 'posted').length,
    pending: posts.filter(p => p.status === 'pending').length,
    failed: posts.filter(p => p.status === 'failed').length,
  };

  return (
    <div className="max-w-3xl space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">Posts</h1>
        <p className="text-xs sm:text-sm text-text-muted">Your LinkedIn post history and scheduled content.</p>
      </div>

      {/* Filter tabs */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        <div className="flex items-center gap-1 p-1 bg-bg-surface border border-border-subtle rounded-xl w-full sm:w-fit overflow-x-auto">
          {statusFilters.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap flex-1 sm:flex-none justify-center ${
                filter === value
                  ? 'bg-bg-elevated border border-border-default text-text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {label}
              <span className={`text-[10px] px-1 sm:px-1.5 py-0.5 rounded-md ${
                filter === value ? 'bg-accent-blue/10 text-accent-blue-bright' : 'bg-bg-overlay text-text-dim'
              }`}>
                {counts[value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Posts list */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="md" className="text-accent-blue/40" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-bg-surface border border-border-subtle rounded-xl">
            <EmptyState
              icon={<FileText className="w-6 h-6" />}
              title="No posts found"
              description={filter === 'all'
                ? 'Your generated posts will appear here once you set up topics and API keys.'
                : `No ${filter} posts at the moment.`
              }
            />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, index }: { post: Post; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = post.content.length > 200;

  const timeStr = post.status === 'pending' && post.scheduledAt
    ? `Scheduled ${formatTime(post.scheduledAt)}`
    : post.status === 'posted' && post.postedAt
    ? `Posted ${formatTime(post.postedAt)}`
    : formatTime(post.createdAt);

  return (
    <div
      className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 hover:border-border-default transition-all duration-150 animate-slide-up opacity-0"
      style={{ animationFillMode: 'forwards', animationDelay: `${(index + 1) * 60}ms` }}
    >
      {/* Meta row */}
      <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-text-muted">
            <Hash className="w-3 h-3 shrink-0" />
            <span className="text-text-secondary font-medium truncate">{post.topicName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant={post.status}>{post.status}</Badge>
        </div>
      </div>

      {/* Content */}
      <div className="relative">
        <p className={`text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-line ${!expanded && isLong ? 'line-clamp-3' : ''}`}>
          {post.content}
        </p>
        {isLong && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] sm:text-xs text-accent-blue-bright hover:text-accent-blue mt-1.5 transition-colors"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center gap-1.5 mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-border-subtle">
        <Calendar className="w-3 h-3 text-text-dim shrink-0" />
        <span className="text-[10px] sm:text-xs text-text-dim">{timeStr}</span>
      </div>
    </div>
  );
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
