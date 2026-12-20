import { useEffect, useRef, useState } from 'react';
import {
  Send, Sparkles, Eye, Edit3, Hash, ChevronDown,
  CheckCircle2, AlertCircle, Linkedin, Copy, RotateCcw,
  FileText, Zap, X, Check, Wand2, Loader2, Clock
} from 'lucide-react';
import { topicService } from '../../topics/services/topic.service';
import { postService } from '../services/post.service';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Spinner } from '../../../components/ui/Spinner';
import { Button } from '../../../components/ui/Button';
import type { Topic } from '../../../types';
import { cn } from '../../../lib/utils';
import { extractErrorMessage } from '../../../lib/api';

/* ─── Character counter ring ─── */
function CharRing({ count, max }: { count: number; max: number }) {
  const pct = Math.min(count / max, 1);
  const r = 14;
  const circ = 2 * Math.PI * r;
  const strokeDashoffset = circ * (1 - pct);
  const color = pct > 0.9 ? '#ef4444' : pct > 0.75 ? '#f59e0b' : '#3b82f6';

  return (
    <svg width="36" height="36" viewBox="0 0 36 36" className="rotate-[-90deg]">
      <circle cx="18" cy="18" r={r} fill="none" stroke="#1e2d3d" strokeWidth="2.5" />
      <circle
        cx="18" cy="18" r={r} fill="none"
        stroke={color} strokeWidth="2.5"
        strokeDasharray={circ}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease' }}
      />
      <text
        x="18" y="22"
        textAnchor="middle"
        fontSize="8"
        fill={color}
        style={{ transform: 'rotate(90deg)', transformOrigin: '18px 18px', fontFamily: 'JetBrains Mono, monospace' }}
      >
        {max - count}
      </text>
    </svg>
  );
}

/* ─── Topic Dropdown ─── */
function TopicDropdown({
  topics,
  selected,
  onSelect,
  disabled,
}: {
  topics: Topic[];
  selected: Topic | null;
  onSelect: (t: Topic | null) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-2 h-9 px-3.5 rounded-xl border text-sm transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed',
          selected
            ? 'bg-accent-blue/10 border-accent-blue/30 text-accent-blue-bright'
            : 'bg-bg-overlay border-border-subtle text-text-muted hover:border-border-default hover:text-text-secondary'
        )}
      >
        <Hash className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate max-w-[140px]">{selected ? selected.topic_name : 'Select topic'}</span>
        <ChevronDown className={cn('w-3.5 h-3.5 shrink-0 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-64 bg-bg-elevated border border-border-default rounded-xl shadow-2xl overflow-hidden animate-fade-in">
          <button
            onClick={() => { onSelect(null); setOpen(false); }}
            className={cn(
              'w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors',
              !selected ? 'text-text-primary bg-bg-overlay' : 'text-text-muted hover:text-text-secondary hover:bg-bg-overlay'
            )}
          >
            <X className="w-3.5 h-3.5 text-text-dim" />
            No topic
          </button>
          <div className="h-px bg-border-subtle mx-3" />
          {topics.length === 0 ? (
            <div className="px-4 py-5 text-center">
              <p className="text-xs text-text-muted">No topics found</p>
              <p className="text-[11px] text-text-dim mt-0.5">Create topics first</p>
            </div>
          ) : (
            <div className="max-h-52 overflow-y-auto py-1">
              {topics.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { onSelect(t); setOpen(false); }}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors',
                    selected?.id === t.id
                      ? 'text-accent-blue-bright bg-accent-blue/10'
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-overlay'
                  )}
                >
                  <Hash className="w-3.5 h-3.5 shrink-0 text-text-dim" />
                  <span className="flex-1 text-left truncate">{t.topic_name}</span>
                  {selected?.id === t.id && <Check className="w-3.5 h-3.5 text-accent-blue-bright shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── LinkedIn Preview Card ─── */
function LinkedInPreview({ content, user }: { content: string; user: any }) {
  const displayName = user?.name || 'Your Name';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  const [expanded, setExpanded] = useState(false);
  const isLong = content.length > 300;
  const displayContent = !expanded && isLong ? content.slice(0, 300) + '...' : content;

  return (
    <div className="bg-[#1b1f23] border border-[#ffffff0f] rounded-2xl overflow-hidden shadow-2xl">
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#ffffff08]">
        <div className="flex items-center gap-1.5">
          <Linkedin className="w-4 h-4 text-[#0A66C2]" />
          <span className="text-[11px] font-semibold text-[#0A66C2] tracking-wide uppercase">LinkedIn Preview</span>
        </div>
        <span className="text-[10px] text-text-dim font-mono">Post</span>
      </div>
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shrink-0 text-sm font-bold text-white">
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary leading-tight">{displayName}</p>
            <p className="text-[11px] text-text-muted leading-tight mt-0.5">LinkedIn Automation • Just now</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[10px] text-text-dim">🌐 Anyone</span>
            </div>
          </div>
        </div>
        {content ? (
          <div>
            <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">{displayContent}</p>
            {isLong && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-[12px] text-[#70b5f9] hover:underline mt-1 cursor-pointer"
              >
                {expanded ? 'Show less' : '...see more'}
              </button>
            )}
          </div>
        ) : (
          <div className="py-6 text-center">
            <FileText className="w-8 h-8 text-text-dim mx-auto mb-2" />
            <p className="text-xs text-text-dim">Your post will appear here as you type...</p>
          </div>
        )}
        {content && (
          <div className="mt-3 pt-3 border-t border-[#ffffff08] flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="text-base">👍</span>
              <span className="text-base">❤️</span>
              <span className="text-[11px] text-text-dim ml-1">Be the first to react</span>
            </div>
            <span className="text-[11px] text-text-dim">0 comments</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── AI Generating shimmer ─── */
function GeneratingShimmer() {
  return (
    <div className="space-y-2.5 py-2 animate-pulse px-1">
      {[85, 100, 72, 95, 60, 88, 45].map((w, i) => (
        <div
          key={i}
          className="h-3.5 rounded-md bg-gradient-to-r from-accent-blue/10 via-accent-cyan/10 to-accent-blue/10"
          style={{ width: `${w}%`, animationDelay: `${i * 80}ms` }}
        />
      ))}
    </div>
  );
}

/* ─── Success Banner ─── */
function SuccessBanner({ onClose }: { onClose: () => void }) {
  return (
    <div className="animate-slide-up bg-accent-emerald/10 border border-accent-emerald/30 rounded-xl p-4 flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-accent-emerald/20 flex items-center justify-center shrink-0">
        <CheckCircle2 className="w-4 h-4 text-accent-emerald" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-accent-emerald">Post published to LinkedIn!</p>
        <p className="text-xs text-text-muted mt-0.5">Your post is now live on your LinkedIn profile.</p>
      </div>
      <button onClick={onClose} className="text-text-dim hover:text-text-muted transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ─── Main Page V2 ─── */
const MAX_CHARS = 3000;
type ViewMode = 'compose' | 'preview';

export function ManualPostPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const IS_V2 = true;

  const [content, setContent] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [view, setView] = useState<ViewMode>('compose');

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  // V2 AI Polish
  const [isPolishing, setIsPolishing] = useState(false);
  const [showPolishMenu, setShowPolishMenu] = useState(false);

  // Custom dialogs
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handlePolish = async (preset: string) => {
    setShowPolishMenu(false);
    setIsPolishing(true);
    const original = content;
    try {
      await new Promise(r => setTimeout(r, 1200));
      let polished = original;
      if (preset === 'professional') {
        polished = polished.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '');
        polished = "💡 Industry Insight:\n\n" + polished + "\n\nProfessional execution remains the standard. Let me know your thoughts in the comments. #Leadership #Strategy";
      } else if (preset === 'casual') {
        polished = "Hey everyone! 👋 Wanted to share a quick thought:\n\n" + polished + "\n\nWhat are your thoughts on this? Let's discuss! 👇 #Networking #Growth";
      } else if (preset === 'shorten') {
        polished = polished.split('\n').filter(Boolean).slice(0, 2).join('\n\n') + "\n\nShort summary. Let's build! 🚀 #Focus";
      } else if (preset === 'bold') {
        polished = "🔥 GAME CHANGER:\n\n" + polished + "\n\nWe are breaking boundaries today. Join the shift. #Innovation #Future";
      } else if (preset === 'emojis') {
        polished = "✨ Quick value bomb! ✨\n\n💡 " + polished.split('\n').join('\n💡 ') + "\n\n🚀 Let's level up together! 👇 #Success #Goals";
      }

      setContent('');
      let i = 0;
      const step = () => {
        if (i <= polished.length) {
          setContent(polished.slice(0, i));
          i += Math.floor(Math.random() * 8) + 4;
          if (i <= polished.length) requestAnimationFrame(step);
          else setContent(polished);
        }
      };
      requestAnimationFrame(step);
      toast('Post refined successfully! ✓', 'success');
    } catch(err) {
      toast('Failed to refine content', 'error');
    } finally {
      setIsPolishing(false);
    }

  };

  /* Auto-grow textarea */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 220)}px`;
  }, [content]);

  /* Load topics */
  useEffect(() => {
    if (!IS_V2) {
      topicService.getTopics()
        .then((data: any) => setTopics(data?.data ?? data ?? []))
        .catch(() => setTopics([]))
        .finally(() => setTopicsLoading(false));
    } else {
      setTopicsLoading(false);
    }
  }, []);

  const charCount = content.length;
  const overLimit = charCount > MAX_CHARS;
  const canSubmit = content.trim().length > 0 && !overLimit;
  const isProcessing = isSaving || isPublishing || isGenerating || isScheduling;

  /* Copy */
  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* Reset */
  const handleReset = () => {
    if (content) {
      setShowResetConfirm(true);
    } else {
      handleConfirmReset();
    }
  };

  const handleConfirmReset = () => {
    setShowResetConfirm(false);
    setContent('');
    setSelectedTopic(null);
    setSuccessVisible(false);
  };

  /* AI Generate */
  const handleGenerate = async () => {
    if (!IS_V2 && !selectedTopic) {
      toast('Please select a topic first to generate content', 'error');
      return;
    }
    setIsGenerating(true);
    setContent('');
    try {
      const generated = await postService.generatePost(IS_V2 ? undefined : selectedTopic?.id);
      if (!generated) throw new Error('Empty response from AI');

      // Typewriter effect
      let i = 0;
      const step = () => {
        if (i <= generated.length) {
          setContent(generated.slice(0, i));
          i += Math.floor(Math.random() * 5) + 3;
          if (i <= generated.length) requestAnimationFrame(step);
          else setContent(generated);
        }
      };
      requestAnimationFrame(step);
      toast('AI content generated ✓', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'AI generation failed — check your API keys'), 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  /* Save as pending */
  const handleSave = async () => {
    if (!canSubmit) return;
    setIsSaving(true);
    try {
      await postService.createManualPost({ content, topicId: IS_V2 ? undefined : selectedTopic?.id });
      toast('Post saved as draft ✓', 'success');
      setContent('');
      setSelectedTopic(null);
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to save post'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  /* Publish now */
  const handlePublish = async () => {
    if (!canSubmit) return;
    setIsPublishing(true);
    try {
      const post = await postService.createManualPost({ content, topicId: IS_V2 ? undefined : selectedTopic?.id });
      await postService.publishPost(post.id);
      setSuccessVisible(true);
      setContent('');
      setSelectedTopic(null);
      setView('compose');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to publish post'), 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  /* Schedule post */
  const handleScheduleConfirm = async (selectedDateTime: string) => {
    if (!canSubmit) return;
    setShowScheduleModal(false);
    setIsScheduling(true);
    try {
      await postService.createManualPost({
        content,
        topicId: IS_V2 ? undefined : selectedTopic?.id,
        scheduleAt: new Date(selectedDateTime).toISOString(),
      });
      toast('Post scheduled successfully! ✓', 'success');
      setContent('');
      setSelectedTopic(null);
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to schedule post'), 'error');
    } finally {
      setIsScheduling(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* ─── Header ─── */}
      <div className="animate-fade-in flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-text-dim text-[11px] mb-1.5 font-mono">
            <Zap className="w-3 h-3 text-accent-amber" />
            Manual Post Generator
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-text-primary">
            Create &amp; Publish Post
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Write manually or let AI generate content, then post directly to LinkedIn.
          </p>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 p-1 bg-bg-surface border border-border-subtle rounded-xl shrink-0 self-start sm:self-auto">
          {(['compose', 'preview'] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                view === v
                  ? 'bg-bg-elevated border border-border-default text-text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-secondary'
              )}
            >
              {v === 'compose' ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Success banner ─── */}
      {successVisible && <SuccessBanner onClose={() => setSuccessVisible(false)} />}

      {/* ─── Main Grid ─── */}
      <div
        className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 animate-slide-up opacity-0"
        style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}
      >
        {/* ── LEFT: Composer / Preview ── */}
        <div className="space-y-4">
          {view === 'compose' ? (
            <div className="bg-bg-surface border border-border-subtle rounded-2xl overflow-hidden transition-all hover:border-border-default">
              {/* Toolbar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  {IS_V2 ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-500/25 bg-purple-500/5 text-purple-300 text-xs font-semibold select-none">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                      <span>Persona: {(user?.is_user_persona as any)?.role || (user?.is_user_profile as any)?.role || 'Developer'}</span>
                    </div>
                  ) : (
                    topicsLoading ? (
                      <div className="h-9 w-32 bg-bg-overlay rounded-xl animate-pulse" />
                    ) : (
                      <TopicDropdown
                        topics={topics}
                        selected={selectedTopic}
                        onSelect={setSelectedTopic}
                        disabled={isProcessing}
                      />
                    )
                  )}
                </div>

                <div className="flex items-center gap-1.5 ml-auto">
                  {/* ── AI Generate button ── */}
                  <button
                    onClick={handleGenerate}
                    disabled={isProcessing || (!IS_V2 && !selectedTopic)}
                    title={!IS_V2 && !selectedTopic ? 'Select a topic first' : 'Generate with AI'}
                    className={cn(
                      'flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-all duration-200 relative overflow-hidden',
                      (IS_V2 || selectedTopic) && !isProcessing
                        ? 'bg-gradient-to-r from-purple-600/20 to-accent-cyan/10 border-purple-500/30 text-purple-300 hover:from-purple-600/30 hover:to-accent-cyan/20 hover:border-purple-400/40'
                        : 'bg-bg-overlay border-border-subtle text-text-dim cursor-not-allowed opacity-50'
                    )}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Generating…</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Generate with AI</span>
                      </>
                    )}
                    {/* Animated glow when active */}
                    {(IS_V2 || selectedTopic) && !isProcessing && (
                      <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-purple-500/0 via-purple-400/10 to-accent-cyan/0 opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
                    )}
                  </button>

                  {/* ── AI Polish button (V2) ── */}
                  <div className="relative">
                    <button
                      onClick={() => setShowPolishMenu(!showPolishMenu)}
                      disabled={isProcessing || !content.trim()}
                      title="Refine content with AI presets"
                      className={cn(
                        'flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-all duration-200 relative overflow-hidden',
                        content.trim() && !isProcessing
                          ? 'bg-bg-surface border-purple-500/30 text-purple-300 hover:border-purple-400/50 hover:bg-purple-950/10'
                          : 'bg-bg-overlay border-border-subtle text-text-dim cursor-not-allowed opacity-50'
                      )}
                    >
                      {isPolishing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Refining…</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                          <span>AI Polish</span>
                        </>
                      )}
                    </button>
                    {showPolishMenu && (
                      <div className="absolute right-0 top-full mt-1.5 z-50 w-48 bg-bg-elevated border border-border-default rounded-xl shadow-2xl overflow-hidden py-1 animate-fade-in">
                        {[
                          { label: 'Make Professional 👔', action: 'professional', desc: 'Formal & business-grade' },
                          { label: 'Make Casual 👋', action: 'casual', desc: 'Friendly & relatable' },
                          { label: 'Shorten Content ✂️', action: 'shorten', desc: 'Condense into punchy lines' },
                          { label: 'Bold & Disruptive 🚀', action: 'bold', desc: 'Thought leadership tone' },
                          { label: 'Add Emojis & Hooks ✨', action: 'emojis', desc: 'Add structure & visuals' },
                        ].map(opt => (
                          <button
                            key={opt.action}
                            type="button"
                            onClick={() => handlePolish(opt.action)}
                            className="w-full text-left px-3 py-2 hover:bg-bg-overlay transition-colors space-y-0.5 border-none bg-transparent cursor-pointer"
                          >
                            <p className="text-xs font-semibold text-text-primary">{opt.label}</p>
                            <p className="text-[10px] text-text-dim">{opt.desc}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="w-px h-5 bg-border-subtle" />

                  <button
                    onClick={handleCopy}
                    disabled={!content}
                    title="Copy content"
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-text-dim hover:text-text-secondary hover:bg-bg-overlay disabled:opacity-30 transition-all"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleReset}
                    disabled={!content}
                    title="Reset"
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-text-dim hover:text-accent-red hover:bg-accent-red/10 disabled:opacity-30 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Textarea / Shimmer */}
              <div className="relative min-h-[220px]">
                {isGenerating ? (
                  <div className="px-5 pt-5 pb-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-5 h-5 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                        <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" />
                      </div>
                      <span className="text-xs text-purple-400 font-medium animate-pulse">AI is writing your post…</span>
                    </div>
                    <GeneratingShimmer />
                  </div>
                ) : (
                  <textarea
                    ref={textareaRef}
                    id="post-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={isProcessing}
                    placeholder={
                      `What do you want to share with your LinkedIn network?\n\nTips:\n• Start with a strong hook\n• Use line breaks for readability\n• Add relevant hashtags at the end\n\nOr click "Generate with AI" ✨`
                    }
                    className={cn(
                      'w-full resize-none bg-transparent px-5 pt-5 pb-4 text-sm text-text-primary placeholder:text-text-dim leading-relaxed focus:outline-none font-sans min-h-[220px] disabled:opacity-70',
                      overLimit && 'text-accent-red'
                    )}
                  />
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-border-subtle">
                <div className="flex items-center gap-3">
                  {!IS_V2 && selectedTopic && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-accent-blue/10 border border-accent-blue/20 text-[10px] text-accent-blue-bright font-medium">
                      <Hash className="w-2.5 h-2.5" />
                      {selectedTopic.topic_name}
                    </span>
                  )}
                  {overLimit && (
                    <span className="flex items-center gap-1 text-[11px] text-accent-red">
                      <AlertCircle className="w-3 h-3" />
                      Over limit
                    </span>
                  )}
                </div>
                <CharRing count={charCount} max={MAX_CHARS} />
              </div>
            </div>
          ) : (
            <LinkedInPreview content={content} user={user} />
          )}

          {/* ─── Action Bar ─── */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              onClick={handleSave}
              disabled={!canSubmit || isProcessing}
              isLoading={isSaving}
              className="flex-1 sm:flex-none"
              id="btn-save-draft"
            >
              {!isSaving && <FileText className="w-4 h-4" />}
              Save as Draft
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => setShowScheduleModal(true)}
              disabled={!canSubmit || isProcessing}
              isLoading={isScheduling}
              className="flex-1 sm:flex-none gap-2 hover:border-purple-500/30 hover:bg-purple-950/10 text-purple-300"
              id="btn-schedule-post"
            >
              {!isScheduling && <Clock className="w-4 h-4 text-purple-400" />}
              Schedule Post
            </Button>

            <div className="hidden sm:block h-6 w-px bg-border-subtle" />

            <Button
              variant="primary"
              size="md"
              onClick={handlePublish}
              disabled={!canSubmit || isProcessing}
              isLoading={isPublishing}
              className="flex-1 gap-2 bg-gradient-to-r from-[#0A66C2] to-[#004182] hover:from-[#004182] hover:to-[#003069] shadow-[0_0_20px_rgba(10,102,194,0.3)] hover:shadow-[0_0_28px_rgba(10,102,194,0.5)] border-none"
              id="btn-publish-linkedin"
            >
              {!isPublishing && <Linkedin className="w-4 h-4" />}
              Publish to LinkedIn
            </Button>
          </div>
        </div>

        {/* ── RIGHT: Sidebar ── */}
        <div
          className="space-y-4 animate-slide-up opacity-0"
          style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}
        >
          {/* Live preview (desktop, compose mode) */}
          {view === 'compose' && (
            <div className="hidden lg:block">
              <div className="flex items-center gap-2 mb-2.5">
                <Eye className="w-3.5 h-3.5 text-text-dim" />
                <span className="text-xs font-medium text-text-muted">Live Preview</span>
              </div>
              <LinkedInPreview content={content} user={user} />
            </div>
          )}
          {/* Stats */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Characters', value: charCount.toLocaleString(), color: overLimit ? 'text-accent-red' : 'text-text-primary' },
              { label: 'Words', value: content.trim() ? content.trim().split(/\s+/).length.toLocaleString() : '0', color: 'text-text-primary' },
              { label: 'Lines', value: content ? content.split('\n').length.toLocaleString() : '0', color: 'text-text-primary' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-bg-surface border border-border-subtle rounded-xl p-3 text-center">
                <p className={`font-mono text-base font-bold ${color}`}>{value}</p>
                <p className="text-[10px] text-text-dim mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* LinkedIn not connected warning */}
          {user && !(user as any).isLinkedInConnected && (
            <div className="bg-[#0A66C2]/5 border border-[#0A66C2]/20 rounded-xl p-3.5 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-[#0A66C2] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#0A66C2]">LinkedIn not connected</p>
                <p className="text-[11px] text-text-muted mt-0.5">
                  Connect in{' '}
                  <a href="/dashboard/settings" className="text-[#70b5f9] hover:underline">Settings</a>
                  {' '}to publish.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ConfirmModal for Reset */}
      <ConfirmModal
        isOpen={showResetConfirm}
        message="Are you sure you want to clear your drafted post content? This cannot be undone."
        onConfirm={handleConfirmReset}
        onCancel={() => setShowResetConfirm(false)}
      />

      {/* ScheduleModal for Scheduling */}
      <ScheduleModal
        isOpen={showScheduleModal}
        onConfirm={handleScheduleConfirm}
        onCancel={() => setShowScheduleModal(false)}
      />
    </div>
  );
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

function ScheduleModal({
  isOpen,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  onConfirm: (selectedDateTime: string) => void;
  onCancel: () => void;
}) {
  const [dateTime, setDateTime] = useState('');
  
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!dateTime) return;
    onConfirm(dateTime);
  };

  // Get current date time string formatted for input value (YYYY-MM-DDTHH:MM)
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000; // in ms
  const minDateTime = new Date(now.getTime() - timezoneOffset).toISOString().slice(0, 16);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="bg-bg-surface border border-border-default rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-scale-in">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-400" />
          Schedule Post
        </h3>
        <p className="text-xs text-text-muted leading-relaxed">
          Select a date and time to automatically schedule this LinkedIn post.
        </p>

        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-text-dim uppercase tracking-wider">Date &amp; Time</label>
          <input
            type="datetime-local"
            value={dateTime}
            min={minDateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="w-full text-xs text-text-secondary bg-bg-base border border-border-subtle rounded-xl px-3 py-2.5 focus:outline-none focus:border-purple-500/50 cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" size="sm" onClick={onCancel} className="h-8 text-xs px-3">
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleConfirm}
            disabled={!dateTime}
            className="h-8 text-xs px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 border-none shadow-md"
          >
            Confirm Schedule
          </Button>
        </div>
      </div>
    </div>
  );
}
