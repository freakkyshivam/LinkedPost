import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Sparkles, CheckCircle2, AlertCircle, Linkedin, Copy, RotateCcw,
  FileText, Zap, X, Check, Loader2, ArrowRight, Eye, Edit3, Clock,
} from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../lib/utils';
import api, { extractErrorMessage } from '../../../lib/api';

/* ─── LinkedIn Preview Helper ─── */
function LinkedInPreview({ content }: { content: string }) {
  const displayContent = content.slice(0, 140);
  const isLong = content.length > 140;
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-bg-surface border border-border-default rounded-2xl overflow-hidden shadow-sm text-left max-w-md mx-auto">
      <div className="bg-bg-base/30 px-4 py-2 border-b border-border-subtle/50 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-accent-blue-bright" />
        <span className="text-[10px] text-text-muted font-semibold tracking-wide uppercase">LinkedIn Feed Preview</span>
      </div>
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shrink-0 text-sm font-bold text-white shadow-md">
            LP
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary leading-tight">LinkedIn Professional</p>
            <p className="text-[11px] text-text-muted leading-tight mt-0.5">Draft Review Mode • Just now</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[10px] text-text-dim">🌐 Anyone</span>
            </div>
          </div>
        </div>
        {content ? (
          <div>
            <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
              {expanded ? content : displayContent}
            </p>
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
          <div className="py-8 text-center">
            <FileText className="w-8 h-8 text-text-dim mx-auto mb-2" />
            <p className="text-xs text-text-dim">Preview will appear here as you type...</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Shimmer ─── */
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

type ViewMode = 'edit' | 'preview';

export function ReviewPostPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [post, setPost] = useState<any>(null);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [view, setView] = useState<ViewMode>('edit');
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [showPolishMenu, setShowPolishMenu] = useState(false);
  const [showGenerateMenu, setShowGenerateMenu] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [copied, setCopied] = useState(false);

  // Success states
  const [isSkipped, setIsSkipped] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    if (!token) {
      setErrorMsg('Invalid token URL.');
      setIsLoading(false);
      return;
    }

    const fetchDraft = async () => {
      try {
        const { data } = await api.get(`/api/v2/posts/review/${token}`);
        if (data.success && data.result) {
          setPost(data.result);
          setContent(data.result.edited_content || data.result.generated_content || '');
        } else {
          setErrorMsg(data.msg || 'Unauthorized link.');
        }
      } catch (err: any) {
        setErrorMsg(extractErrorMessage(err, 'Link has expired or was already used.'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchDraft();
  }, [token]);

  const handleSave = async () => {
    if (!content.trim() || isSaving) return;
    setIsSaving(true);
    try {
      await api.patch(`/api/v2/posts/review/${token}`, { edited_content: content });
      toast('Changes saved successfully ✓', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to save changes'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!content.trim() || isPublishing) return;
    setIsPublishing(true);
    try {
      // First save changes
      await api.patch(`/api/v2/posts/review/${token}`, { edited_content: content });
      // Then publish
      await api.post(`/api/v2/posts/review/${token}/publish`);
      setIsPublished(true);
      toast('Published successfully! 🚀', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to publish post'), 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSkip = () => {
    if (window.confirm('Are you sure you want to skip and discard this post? It will not be published.')) {
      setIsSkipped(true);
      toast('Draft post skipped ✓', 'success');
    }
  };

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
      toast('Tone refined successfully! ✓', 'success');
    } catch (err) {
      toast('Failed to refine content', 'error');
    } finally {
      setIsPolishing(false);
    }
  };

  const handleGenerateNew = async (promptType: string) => {
    setShowGenerateMenu(false);
    setIsGenerating(true);
    setContent('');
    try {
      await new Promise(r => setTimeout(r, 1500));
      let generated = '';
      if (promptType === 'tech') {
        generated = `💡 Senior Developer tip:\n\nStop writing complex nested map functions. Use flat structures and early return guard clauses to make your codebase 10x more readable and easier to test.\n\n#Software #Coding #Architecture`;
      } else if (promptType === 'startup') {
        generated = `🚀 Startup growth lesson:\n\nBuild products that solve a painful problem for 10 users first, rather than a mild convenience for 10,000. Hyper-focus on user feedback loops.\n\n#Startup #Founders #Growth`;
      } else if (promptType === 'leader') {
        generated = `💡 Leadership reminder:\n\nEmpower your team by setting clear goals and context, not by micro-managing their tasks. Trust is the ultimate productivity multiplier.\n\n#Management #Leadership #Culture`;
      } else {
        generated = `✨ Custom AI Generated Post:\n\nHere is your custom crafted post based on your instruction: "${customPrompt || 'Professional Brand growth'}"\n\nFocus on delivering high-value insights to your audience.\n\n#LinkedIn #PersonalBrand`;
      }

      setContent('');
      let i = 0;
      const step = () => {
        if (i <= generated.length) {
          setContent(generated.slice(0, i));
          i += Math.floor(Math.random() * 6) + 3;
          if (i <= generated.length) requestAnimationFrame(step);
          else setContent(generated);
        }
      };
      requestAnimationFrame(step);
      setCustomPrompt('');
      toast('New draft content generated ✓', 'success');
    } catch (err) {
      toast('Failed to generate content', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // State guards
  const isProcessing = isSaving || isPublishing || isGenerating || isPolishing;
  const canSubmit = content.trim().length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-accent-blue-bright animate-spin mb-3" />
        <p className="text-sm text-text-muted font-medium">Validating review token...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-glow-blue/20 pointer-events-none" />
        
        <div className="relative z-10 max-w-sm w-full bg-bg-surface border border-border-subtle rounded-3xl p-6 text-center shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-accent-red/10 border border-accent-red/20 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-accent-red" />
          </div>
          <h2 className="font-display text-lg font-bold text-text-primary mb-1">Invalid Review Link</h2>
          <p className="text-xs text-text-muted leading-relaxed mb-6">
            {errorMsg || 'This review link is invalid, has expired, or was already used.'}
          </p>
          <Button onClick={() => navigate('/')} className="w-full text-xs font-semibold">
            Back to Homepage
          </Button>
        </div>
      </div>
    );
  }

  if (isPublished) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-glow-blue/20 pointer-events-none" />

        <div className="relative z-10 max-w-md w-full bg-bg-surface border border-border-subtle rounded-3xl p-8 text-center shadow-2xl space-y-5">
          <div className="w-14 h-14 rounded-full bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-accent-emerald" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-text-primary">Post Published!</h2>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Your drafted post has been updated and successfully published to LinkedIn.
            </p>
          </div>
          <div className="bg-bg-elevated/40 border border-border-subtle/50 rounded-2xl p-4 text-left font-mono text-xs text-text-secondary leading-relaxed max-h-[160px] overflow-y-auto whitespace-pre-wrap">
            {content}
          </div>
          <Button onClick={() => navigate('/')} className="w-full text-xs font-semibold">
            Done
          </Button>
        </div>
      </div>
    );
  }

  if (isSkipped) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-glow-blue/20 pointer-events-none" />

        <div className="relative z-10 max-w-md w-full bg-bg-surface border border-border-subtle rounded-3xl p-8 text-center shadow-2xl space-y-5">
          <div className="w-14 h-14 rounded-full bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center mx-auto animate-pulse">
            <Clock className="w-7 h-7 text-accent-amber" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-text-primary">Draft Post Skipped</h2>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              This post has been discarded and skipped. It will not be posted to LinkedIn.
            </p>
          </div>
          <Button onClick={() => navigate('/')} className="w-full text-xs font-semibold">
            Back to Homepage
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base py-16 px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-glow-blue/10 pointer-events-none" />

      <div className="relative max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-subtle/50 pb-5">
          <div>
            <div className="flex items-center gap-2 text-purple-400 text-[11px] mb-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              Email Review Queue Portal
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-text-primary">
              Review &amp; Edit Draft Post
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Refine your draft, generate new variations, or publish directly to your feed.
            </p>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 bg-bg-surface border border-border-subtle rounded-xl shrink-0 self-start sm:self-auto shadow-sm">
            {(['edit', 'preview'] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all capitalize border-none cursor-pointer',
                  view === v
                    ? 'bg-bg-elevated text-text-primary shadow-sm font-semibold'
                    : 'text-text-muted hover:text-text-secondary bg-transparent'
                )}
              >
                {v === 'edit' ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Content columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left panel: Composer / Review Editor */}
          <div className="lg:col-span-2 space-y-4">
            
            <div className="bg-bg-surface border border-border-default rounded-2xl overflow-hidden shadow-card hover:border-border-default transition-all duration-200">
              
              {/* Toolbar */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border-subtle bg-bg-base/30">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-text-muted">Draft Editor</span>
                
                <div className="flex items-center gap-2">
                  {/* AI Regenerate */}
                  <div className="relative">
                    <button
                      onClick={() => setShowGenerateMenu(!showGenerateMenu)}
                      disabled={isProcessing}
                      className="flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-accent-blue/10 border border-accent-blue/20 text-[10px] text-accent-blue-bright font-semibold hover:bg-accent-blue/20 transition-all cursor-pointer"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          <span>Generate New</span>
                        </>
                      )}
                    </button>
                    {showGenerateMenu && (
                      <div className="absolute left-0 top-full mt-1.5 z-50 w-52 bg-bg-elevated border border-border-default rounded-xl shadow-2xl overflow-hidden py-1.5 animate-fade-in text-left">
                        {[
                          { label: 'Developer Tip ⚡', action: 'tech', desc: 'Focus on coding lessons' },
                          { label: 'Startup Growth 🚀', action: 'startup', desc: 'Focus on building scaling models' },
                          { label: 'Team Leadership 💡', action: 'leader', desc: 'Focus on empathy and trust' },
                        ].map(opt => (
                          <button
                            key={opt.action}
                            type="button"
                            onClick={() => handleGenerateNew(opt.action)}
                            className="w-full text-left px-3 py-1.5 hover:bg-bg-overlay transition-colors space-y-0.5 border-none bg-transparent cursor-pointer"
                          >
                            <p className="text-[11px] font-semibold text-text-primary">{opt.label}</p>
                            <p className="text-[9px] text-text-dim leading-none">{opt.desc}</p>
                          </button>
                        ))}
                        
                        {/* Custom prompt generation inside dropdown */}
                        <div className="border-t border-border-subtle/50 mt-1.5 pt-2 px-2.5 pb-1 space-y-1.5">
                          <p className="text-[9px] text-text-dim uppercase font-bold">Custom Prompt</p>
                          <input
                            type="text"
                            value={customPrompt}
                            onChange={(e) => setCustomPrompt(e.target.value)}
                            placeholder="e.g. scaling databases..."
                            className="w-full text-[10px] bg-bg-base border border-border-subtle rounded px-2 py-1 focus:outline-none focus:border-accent-blue/50 text-text-primary"
                          />
                          <button
                            onClick={() => handleGenerateNew('custom')}
                            disabled={!customPrompt.trim()}
                            className="w-full h-6 rounded bg-accent-blue text-white text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            Generate custom
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* AI Polish */}
                  <div className="relative">
                    <button
                      onClick={() => setShowPolishMenu(!showPolishMenu)}
                      disabled={isProcessing || !content.trim()}
                      className="flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-300 font-semibold hover:bg-purple-950/20 transition-all cursor-pointer"
                    >
                      {isPolishing ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Polishing...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3 h-3 text-purple-400" />
                          <span>AI Polish</span>
                        </>
                      )}
                    </button>
                    {showPolishMenu && (
                      <div className="absolute right-0 top-full mt-1.5 z-50 w-48 bg-bg-elevated border border-border-default rounded-xl shadow-2xl overflow-hidden py-1 animate-fade-in text-left">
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
                            className="w-full text-left px-3 py-1.5 hover:bg-bg-overlay transition-colors space-y-0.5 border-none bg-transparent cursor-pointer"
                          >
                            <p className="text-[11px] font-semibold text-text-primary">{opt.label}</p>
                            <p className="text-[9px] text-text-dim leading-none">{opt.desc}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="w-px h-4 bg-border-subtle" />

                  <button
                    onClick={handleCopy}
                    disabled={!content}
                    title="Copy content"
                    className="w-7 h-7 flex items-center justify-center rounded text-text-dim hover:text-text-secondary hover:bg-bg-overlay disabled:opacity-30 transition-all cursor-pointer border-none bg-transparent"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Textarea / Shimmer */}
              <div className="relative min-h-[260px]">
                {isGenerating ? (
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                      <span className="text-xs text-purple-400 font-medium">AI is rewriting your draft...</span>
                    </div>
                    <GeneratingShimmer />
                  </div>
                ) : view === 'edit' ? (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={isProcessing}
                    placeholder="Enter draft content here..."
                    className="w-full resize-none bg-transparent px-5 py-4 text-sm text-text-primary placeholder:text-text-dim leading-relaxed focus:outline-none font-sans min-h-[260px] border-none"
                  />
                ) : (
                  <div className="px-5 py-4 min-h-[260px] text-left">
                    <LinkedInPreview content={content} />
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Skip Post */}
              <Button
                variant="secondary"
                size="md"
                onClick={handleSkip}
                disabled={isProcessing}
                className="flex-1 sm:flex-none border-accent-red/20 text-accent-red hover:bg-accent-red/5"
              >
                Skip Post
              </Button>

              {/* Spacer */}
              <div className="flex-1" />

              {/* Save Changes */}
              <Button
                variant="secondary"
                size="md"
                onClick={handleSave}
                disabled={!canSubmit || isProcessing}
                isLoading={isSaving}
                className="flex-1 sm:flex-none"
              >
                {!isSaving && <FileText className="w-4 h-4" />}
                Save Changes
              </Button>

              {/* Publish to LinkedIn */}
              <Button
                variant="primary"
                size="md"
                onClick={handlePublish}
                disabled={!canSubmit || isProcessing}
                isLoading={isPublishing}
                className="flex-1 sm:flex-none gap-2 bg-gradient-to-r from-[#0A66C2] to-[#004182] hover:from-[#004182] hover:to-[#003069] shadow-[0_0_20px_rgba(10,102,194,0.3)] border-none"
              >
                {!isPublishing && <Linkedin className="w-4 h-4" />}
                Publish to LinkedIn
              </Button>
            </div>

          </div>

          {/* Right panel: Information sidebar */}
          <div className="space-y-4">
            
            {/* Desktop Preview */}
            {view === 'edit' && (
              <div className="hidden lg:block">
                <LinkedInPreview content={content} />
              </div>
            )}

            {/* Stats Card */}
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-5 shadow-sm text-left">
              <h4 className="text-[11px] font-semibold text-text-dim uppercase tracking-wider mb-3">Draft Stats</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-bg-base/30 rounded-xl border border-border-subtle/50 text-center">
                  <p className="font-mono text-base font-bold text-text-primary">{content.length}</p>
                  <p className="text-[10px] text-text-dim mt-0.5">Characters</p>
                </div>
                <div className="p-3 bg-bg-base/30 rounded-xl border border-border-subtle/50 text-center">
                  <p className="font-mono text-base font-bold text-text-primary">
                    {content.trim() ? content.trim().split(/\s+/).length : 0}
                  </p>
                  <p className="text-[10px] text-text-dim mt-0.5">Words</p>
                </div>
              </div>
            </div>

            {/* Hint Box */}
            <div className="bg-purple-950/10 border border-purple-500/25 rounded-2xl p-4 flex gap-3 text-left">
              <Zap className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-purple-300">Quick Tip</p>
                <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">
                  Use the **AI Polish** dropdown to change the voice, add expressive emojis, or optimize hooks instantly before posting.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
