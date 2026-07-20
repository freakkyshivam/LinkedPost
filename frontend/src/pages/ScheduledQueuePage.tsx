import { useEffect, useState } from 'react';
import { Clock, Mail, Calendar, Send, Trash2, Archive, RefreshCw, Inbox, CheckCircle2, Edit2, Check, X } from 'lucide-react';
import { postService } from '../services/postService';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner, EmptyState } from '../components/ui/Spinner';
import { useToast } from '../context/ToastContext';
import type { Post } from '../types';
import { extractErrorMessage } from '../services/api';

export function ScheduledQueuePage() {
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'scheduled' | 'review'>('scheduled');
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);

  const loadQueue = () => {
    setIsRefreshing(true);
    // Fetch first page of posts
    const dummySetTotalPages = () => {};
    postService.getPosts(1, dummySetTotalPages)
      .then((data: Post[]) => {
        setPosts(data);
      })
      .catch((err) => {
        console.error('Failed to load queue posts:', err);
        toast('Failed to load queue items', 'error');
      })
      .finally(() => {
        setIsLoading(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handlePublish = async (id: string) => {
    setActioningId(id);
    try {
      await postService.publishPost(id);
      toast('Post published successfully!', 'success');
      loadQueue();
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to publish post'), 'error');
    } finally {
      setActioningId(null);
    }
  };

  const handleArchive = async (id: string) => {
    setActioningId(id);
    try {
      await postService.archivePost(id);
      toast('Post archived successfully!', 'success');
      loadQueue();
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to archive post'), 'error');
    } finally {
      setActioningId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    setActioningId(id);
    try {
      await postService.deletePost(id);
      toast('Post deleted successfully', 'success');
      loadQueue();
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to delete post'), 'error');
    } finally {
      setActioningId(null);
    }
  };

  const handleSendEmail = async (id: string) => {
    setSendingEmailId(id);
    try {
      await postService.sendReviewEmail(id);
      toast('Review email dispatched successfully! ✉️', 'success');
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to send review email'), 'error');
    } finally {
      setSendingEmailId(null);
    }
  };

  const handleSaveReview = async (id: string, editedContent: string) => {
    try {
      await postService.reviewPost(id, editedContent);
      toast('Post reviewed and updated successfully!', 'success');
      loadQueue();
    } catch (err) {
      console.error(err);
      toast(extractErrorMessage(err, 'Failed to update post content'), 'error');
      throw err;
    }
  };

  // Filter posts
  const scheduledPosts = posts.filter(p => p.status === 'scheduled');
  const reviewPosts = posts.filter(p => p.status === 'draft' || p.status === 'pending');

  const counts = {
    scheduled: scheduledPosts.length,
    review: reviewPosts.length
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">Queue Manager</h1>
          <p className="text-xs sm:text-sm text-text-muted">Manage scheduled publications and pending email draft reviews.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadQueue} isLoading={isRefreshing} className="shrink-0 gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-bg-surface border border-border-subtle rounded-xl w-full sm:w-fit">
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'scheduled'
              ? 'bg-bg-elevated border border-border-default text-text-primary shadow-sm'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Scheduled Posts</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
            activeTab === 'scheduled' ? 'bg-purple-500/20 text-purple-300' : 'bg-bg-overlay text-text-dim'
          }`}>
            {counts.scheduled}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('review')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'review'
              ? 'bg-bg-elevated border border-border-default text-text-primary shadow-sm'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Review Queue</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
            activeTab === 'review' ? 'bg-accent-blue/20 text-accent-blue-bright' : 'bg-bg-overlay text-text-dim'
          }`}>
            {counts.review}
          </span>
        </button>
      </div>

      {/* Content */}
      <div>
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner size="md" className="text-accent-blue/40" />
          </div>
        ) : activeTab === 'scheduled' ? (
          scheduledPosts.length === 0 ? (
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-8 text-center max-w-lg mx-auto">
              <EmptyState
                icon={<Calendar className="w-6 h-6 text-text-dim" />}
                title="No scheduled posts"
                description="Use the compose button or schedule manual posts to fill your automated pipeline queue."
              />
            </div>
          ) : (
            <div className="space-y-4">
              {scheduledPosts.map(post => (
                <QueueCard
                  key={post.id}
                  post={post}
                  type="scheduled"
                  actioning={actioningId === post.id}
                  onPublish={handlePublish}
                  onArchive={handleArchive}
                  onDelete={handleDelete}
                  onSaveReview={handleSaveReview}
                />
              ))}
            </div>
          )
        ) : (
          reviewPosts.length === 0 ? (
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-8 text-center max-w-lg mx-auto">
              <EmptyState
                icon={<Mail className="w-6 h-6 text-text-dim" />}
                title="Review queue empty"
                description="Draft posts awaiting email review links will appear here once generated by the scheduler."
              />
            </div>
          ) : (
            <div className="space-y-4">
              {reviewPosts.map(post => (
                <QueueCard
                  key={post.id}
                  post={post}
                  type="review"
                  actioning={actioningId === post.id}
                  sendingEmail={sendingEmailId === post.id}
                  onPublish={handlePublish}
                  onArchive={handleArchive}
                  onDelete={handleDelete}
                  onSendEmail={handleSendEmail}
                  onSaveReview={handleSaveReview}
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

function QueueCard({
  post,
  type,
  actioning,
  sendingEmail,
  onPublish,
  onArchive,
  onDelete,
  onSendEmail,
  onSaveReview
}: {
  post: Post;
  type: 'scheduled' | 'review';
  actioning: boolean;
  sendingEmail?: boolean;
  onPublish: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onSendEmail?: (id: string) => void;
  onSaveReview: (id: string, editedContent: string) => Promise<void>;
}) {
  const isScheduled = type === 'scheduled';
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveEdit = async () => {
    if (!editedContent.trim()) return;
    setIsSaving(true);
    try {
      await onSaveReview(post.id, editedContent);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedContent(post.content);
    setIsEditing(false);
  };
  
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-2xl p-4 sm:p-5 hover:border-border-default transition-all duration-200">
      {/* Upper status ribbon */}
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Badge variant={post.status}>{post.status}</Badge>
          <span className="text-[10px] font-mono text-text-muted bg-bg-overlay px-2 py-0.5 rounded border border-border-subtle">
            {post.topicName || 'Personal Brand'}
          </span>
        </div>
        
        {isScheduled && post.scheduledAt && (
          <span className="text-xs font-semibold text-purple-300 bg-purple-900/10 border border-purple-500/20 px-2.5 py-1 rounded-xl flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            Runs: {new Date(post.scheduledAt).toLocaleString()}
          </span>
        )}

        {!isScheduled && (
          <span className="text-xs font-semibold text-accent-blue-bright bg-accent-blue/10 border border-accent-blue/20 px-2.5 py-1 rounded-xl flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-accent-blue-bright" />
            Review Draft
          </span>
        )}
      </div>

      {/* Post Content preview or editor */}
      {isEditing ? (
        <div className="space-y-3 mb-4">
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            disabled={isSaving}
            className="w-full bg-bg-base border border-border-default rounded-xl p-3 text-xs sm:text-sm text-text-secondary focus:outline-none focus:border-accent-blue leading-relaxed whitespace-pre-wrap h-32 resize-none"
            placeholder="Edit draft content..."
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
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-line border-l-2 border-border-subtle pl-3.5 py-1 mb-4">
          {post.content}
        </p>
      )}

      {/* Action panel footer */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-border-subtle/50 flex-wrap">
        <div className="text-[10px] sm:text-xs text-text-dim flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Created: {new Date(post.createdAt).toLocaleDateString()}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Review & Edit Inline Trigger (only in non-editing mode) */}
          {!isEditing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsEditing(true)}
              disabled={actioning || sendingEmail}
              className="h-8 text-[11px] font-semibold border-border-subtle bg-bg-base/40 text-text-secondary hover:text-text-primary flex items-center gap-1 px-3 rounded-lg"
              title="Review & Edit directly"
            >
              <Edit2 className="w-3 h-3" />
              <span>Review &amp; Edit</span>
            </Button>
          )}

          {/* Send Review Email Button (Review Queue only) */}
          {!isScheduled && onSendEmail && !isEditing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSendEmail(post.id)}
              disabled={actioning || sendingEmail}
              isLoading={sendingEmail}
              className="h-8 text-[11px] font-semibold border-accent-blue/20 bg-accent-blue/5 hover:bg-accent-blue/15 text-accent-blue-bright flex items-center gap-1.5 px-3 rounded-lg"
              title="Resend Magic Link Email"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Resend Email</span>
            </Button>
          )}

          {/* Quick Publish Button */}
          {!isEditing && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onPublish(post.id)}
              disabled={actioning || sendingEmail}
              isLoading={actioning}
              className="h-8 text-[11px] font-bold px-3 rounded-lg flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish Now</span>
            </Button>
          )}

          {/* Archive Button */}
          {!isEditing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onArchive(post.id)}
              disabled={actioning || sendingEmail}
              className="h-8 text-[11px] font-medium border-border-subtle rounded-lg hover:border-amber-500/30 hover:bg-amber-950/10 text-amber-300 flex items-center gap-1 px-2.5"
            >
              <Archive className="w-3.5 h-3.5" />
            </Button>
          )}

          {/* Delete Button */}
          {!isEditing && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete(post.id)}
              disabled={actioning || sendingEmail}
              className="h-8 rounded-lg px-2.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
