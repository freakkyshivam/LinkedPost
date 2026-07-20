import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Calendar, Hash, RefreshCw, Trash2, Send, BarChart2, ThumbsUp, MessageSquare, TrendingUp, Linkedin, Archive, Edit2, Check, X } from 'lucide-react';
import { postService } from '../services/postService';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner, EmptyState } from '../components/ui/Spinner';
import type { Post, PostStatus } from '../types';
import { extractErrorMessage } from '../services/api';

const statusFilters: Array<{ label: string; value: PostStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Published', value: 'published' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Draft', value: 'draft' },
  { label: 'Failed', value: 'failed' },
  { label: 'Archived', value: 'archived' },
];

export function PostsPage() {
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<PostStatus | 'all'>('all');

  const loadPosts = () => {
    setIsRefreshing(true);
    postService.getPosts( page, setTotalPages )
      .then((data: Post[]) =>{ 
        setPosts(data)}
      )
      .catch((err) => {
        console.error('Failed to load posts:', err);
        setPosts([]);
      })
      .finally(() => {
        setIsLoading(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    loadPosts();
  }, [page]);

  const handlePrev = ()=>{
    setPage((p) => Math.max(p - 1, 1));
    loadPosts();
  }

  const handleNext = ()=>{
    setPage((p)=> p + 1);
    loadPosts();
  }

  const filtered = filter === 'all' 
    ? posts 
    : filter === 'published'
      ? posts.filter(p => p.status === 'published' || p.status === 'posted')
      : filter === 'draft'
        ? posts.filter(p => p.status === 'draft' || p.status === 'pending')
        : posts.filter(p => p.status === filter);

  const counts = {
    all: posts.length,
    published: posts.filter(p => p.status === 'published' || p.status === 'posted').length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    draft: posts.filter(p => p.status === 'draft' || p.status === 'pending').length,
    failed: posts.filter(p => p.status === 'failed').length,
    archived: posts.filter(p => p.status === 'archived').length,
    posted: posts.filter(p => p.status === 'published' || p.status === 'posted').length, // Fallbacks
    pending: posts.filter(p => p.status === 'draft' || p.status === 'pending').length,
  };

  return (
    <div className="max-w-3xl space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-in flex items-start justify-between">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">Posts</h1>
          <p className="text-xs sm:text-sm text-text-muted">Your LinkedIn post history and scheduled content.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadPosts} isLoading={isRefreshing} className="shrink-0 group">
          {!isRefreshing && <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />}
          <span className="hidden sm:inline">Refresh</span>
        </Button>
         
      </div>

      {/* Queue Alert Indicator */}
      {counts.draft > 0 && (
        <div className="bg-accent-blue/5 border border-accent-blue/20 rounded-xl p-3.5 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-blue/10 flex items-center justify-center shrink-0 border border-accent-blue/20">
              <Calendar className="w-4 h-4 text-accent-blue-bright" />
            </div>
            <div>
              <p className="text-xs font-semibold text-text-primary">Automation Queue Active</p>
              <p className="text-[11px] text-text-muted mt-0.5">
                You have {counts.draft} draft {counts.draft === 1 ? 'post' : 'posts'} pending publication.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/settings"
            className="text-[10px] font-medium text-accent-blue-bright hover:text-accent-blue hover:underline bg-accent-blue/10 border border-accent-blue/20 px-2.5 py-1.5 rounded-lg shrink-0 transition-all"
          >
            View Schedule
          </Link>
        </div>
      )}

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
              <PostCard key={post.id} post={post} index={i} onUpdate={loadPosts} />
            ))}
          </div>
        )}
      </div>

      {/* Premium Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border-subtle pt-4 mt-6 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '250ms' }}>
          <span className="text-xs text-text-muted">
            Showing page <span className="text-text-secondary font-medium">{page}</span> of <span className="text-text-secondary font-medium">{totalPages}</span>
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePrev}
              disabled={page === 1}
              className="h-8 text-xs font-medium"
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              disabled={page === totalPages}
              className="h-8 text-xs font-medium"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function PostCard({ post, index, onUpdate }: { post: Post; index: number; onUpdate: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isUnarchiving, setIsUnarchiving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [isSaving, setIsSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const isLong = post.content.length > 200;

  const handleSaveEdit = async () => {
    if (!editedContent.trim()) return;
    setIsSaving(true);
    try {
      await postService.reviewPost(post.id, editedContent);
      setIsEditing(false);
      onUpdate();
    } catch (err) {
      console.error(err);
      setAlertMessage(extractErrorMessage(err, 'Failed to update post content'));
      setShowAlert(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedContent(post.content);
    setIsEditing(false);
  };

  const timeStr = post.status === 'scheduled' && post.scheduledAt
    ? `Scheduled ${formatTime(post.scheduledAt)}`
    : (post.status === 'draft' || post.status === 'pending') && post.scheduledAt
    ? `Scheduled ${formatTime(post.scheduledAt)}`
    : (post.status === 'published' || post.status === 'posted') && post.postedAt
    ? `Posted ${formatTime(post.postedAt)}`
    : formatTime(post.createdAt);

  const handleArchive = async () => {
    setIsArchiving(true);
    try {
      await postService.archivePost(post.id);
      onUpdate();
    } catch (err) {
      console.error(err);
      setAlertMessage(extractErrorMessage(err, 'Failed to archive post'));
      setShowAlert(true);
    } finally {
      setIsArchiving(false);
    }
  };

  const handleUnarchive = async () => {
    setIsUnarchiving(true);
    try {
      await postService.unarchivePost(post.id);
      onUpdate();
    } catch (err) {
      console.error(err);
      setAlertMessage(extractErrorMessage(err, 'Failed to unarchive post'));
      setShowAlert(true);
    } finally {
      setIsUnarchiving(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      await postService.publishPost(post.id);
      onUpdate();
    } catch (err) {
      console.error(err);
      setAlertMessage(extractErrorMessage(err, 'Failed to publish post'));
      setShowAlert(true);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDeleteClick = () => {
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    setShowConfirm(false);
    setIsDeleting(true);
    try {
      await postService.deletePost(post.id);
      onUpdate();
    } catch (err) {
      console.error(err);
      setAlertMessage(extractErrorMessage(err, 'Failed to delete post'));
      setShowAlert(true);
    } finally {
      setIsDeleting(false);
    }
  };

  const isPublished = post.status === 'published' || post.status === 'posted';
  const deleteMessage = isPublished
    ? 'WARNING: Deleting this post will permanently remove it from your LinkedIn profile as well. Do you want to proceed?'
    : 'Are you sure you want to delete this post?';

  const linkedinUrl = post.linkedinPostUrn
    ? `https://www.linkedin.com/feed/update/${post.linkedinPostUrn}`
    : null;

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

      {/* Schedule Bar */}
      {post.status === 'scheduled' && post.scheduledAt && (
        <div className="mb-3.5 flex items-center justify-between p-2.5 bg-purple-900/10 border border-purple-500/20 rounded-xl">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-[11px] font-semibold text-purple-300">
              Scheduled to post: {new Date(post.scheduledAt).toLocaleString()}
            </span>
          </div>
          <span className="text-[9px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-bold uppercase tracking-wider">
            {formatTime(post.scheduledAt)}
          </span>
        </div>
      )}

      {/* Content */}
      {isEditing ? (
        <div className="space-y-3 mb-4">
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            disabled={isSaving}
            className="w-full bg-bg-base border border-border-default rounded-xl p-3 text-xs sm:text-sm text-text-secondary focus:outline-none focus:border-accent-blue leading-relaxed whitespace-pre-wrap h-32 resize-none"
            placeholder="Edit post content..."
          />
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveEdit}
              disabled={isSaving}
              isLoading={isSaving}
              className="h-8 text-[11px] font-bold px-3 rounded-lg flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Review</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCancelEdit}
              disabled={isSaving}
              className="h-8 text-[11px] font-medium border-border-subtle rounded-lg px-3"
            >
              <X className="w-3.5 h-3.5 mr-1 inline" />
              <span>Cancel</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <p className={`text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-line ${!expanded && isLong ? 'line-clamp-3' : ''}`}>
            {post.content}
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-[11px] sm:text-xs text-accent-blue-bright hover:text-accent-blue mt-1.5 transition-colors cursor-pointer"
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      )}

      {/* Images Grid */}
      {post.images && post.images.length > 0 && (
        <div className={`grid gap-2 mt-3 rounded-xl overflow-hidden border border-border-subtle ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {post.images.map((imgUrl, i) => (
            <img
              key={i}
              src={imgUrl}
              alt={`Post attachment ${i + 1}`}
              className="w-full h-48 sm:h-64 object-cover hover:scale-[1.01] transition-transform duration-200"
            />
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-border-subtle">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3 text-text-dim shrink-0" />
          <span className="text-[10px] sm:text-xs text-text-dim">{timeStr}</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[10px] sm:text-xs font-semibold bg-[#0A66C2]/15 border border-[#0A66C2]/30 text-[#70b5f9] hover:bg-[#0A66C2]/25 transition-all"
            >
              <Linkedin className="w-3 h-3" />
              <span>View Post</span>
            </a>
          )}
          {(post.status === 'draft' || post.status === 'pending' || post.status === 'scheduled') && !isEditing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsEditing(true)}
              disabled={isPublishing || isDeleting || isArchiving}
              className="h-7 px-2.5 rounded-md hover:border-accent-blue/35 hover:bg-accent-blue/5 text-text-secondary hover:text-text-primary"
              title="Review & Edit directly"
            >
              <Edit2 className="w-3 h-3 sm:mr-1" />
              <span className="hidden sm:inline">Review &amp; Edit</span>
            </Button>
          )}
          {post.status !== 'archived' && !isEditing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleArchive}
              isLoading={isArchiving}
              className="h-7 px-2.5 rounded-md hover:border-amber-500/30 hover:bg-amber-950/10 text-amber-300"
              title="Archive Post"
            >
              <Archive className="w-3 h-3 sm:mr-1" />
              <span className="hidden sm:inline">Archive</span>
            </Button>
          )}
          {post.status === 'archived' && !isEditing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleUnarchive}
              isLoading={isUnarchiving}
              className="h-7 px-2.5 rounded-md hover:border-accent-blue/30 hover:bg-accent-blue/5 text-accent-blue-bright"
              title="Unarchive Post"
            >
              <RefreshCw className="w-3 h-3 sm:mr-1" />
              <span className="hidden sm:inline">Unarchive</span>
            </Button>
          )}
          {post.status !== 'published' && post.status !== 'posted' && post.status !== 'archived' && !isEditing && (
            <Button variant="primary" size="sm" onClick={handlePublish} isLoading={isPublishing} className="h-7 text-[10px] sm:text-xs px-2.5 rounded-md">
              <Send className="w-3 h-3 sm:mr-1.5" /> 
              <span className="hidden sm:inline">
                {post.status === 'failed' ? 'Retry Publish' : 'Publish Now'}
              </span>
            </Button>
          )}
          {!isEditing && (
            <Button variant="danger" size="sm" onClick={handleDeleteClick} isLoading={isDeleting} className="h-7 px-2 rounded-md">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Modals */}
      <ConfirmModal
        isOpen={showConfirm}
        message={deleteMessage}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowConfirm(false)}
      />
      <AlertModal
        isOpen={showAlert}
        message={alertMessage}
        onClose={() => setShowAlert(false)}
      />
      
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

function ConfirmModal({
  isOpen,
  message,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-all duration-300">
      <div className="bg-bg-surface border border-border-default rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-scale-in">
        <h3 className="text-sm font-bold text-text-primary">Confirm Action</h3>
        <p className="text-xs text-text-muted leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" size="sm" onClick={onCancel} className="h-8 text-xs px-3">
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} className="h-8 text-xs px-3">
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
}

function AlertModal({
  isOpen,
  message,
  onClose,
}: {
  isOpen: boolean;
  message: string;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-all duration-300">
      <div className="bg-bg-surface border border-border-default rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-scale-in">
        <h3 className="text-sm font-bold text-text-primary">Alert</h3>
        <p className="text-xs text-text-muted leading-relaxed">{message}</p>
        <div className="flex items-center justify-end pt-2">
          <Button variant="primary" size="sm" onClick={onClose} className="h-8 text-xs px-4">
            OK
          </Button>
        </div>
      </div>
    </div>
  );
}
