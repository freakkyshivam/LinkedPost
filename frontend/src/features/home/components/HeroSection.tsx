import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../components/ui/Button';

/* ─── Google SVG icon ─── */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

const PROOF_ITEMS = [
  'No credit card required',
  'Set up in 2 minutes',
  'Cancel anytime',
];

const TEMPLATES = [
  {
    label: 'Founder Persona 🚀',
    prompt: 'AI Tech Founder — writing about scaling deep-tech startups...',
    result: `🚀 Scaling an AI startup isn't about the model size anymore — it's about the workflow distribution.\n\nThe real value lies in building tight task loops where developers and AI collaborate dynamically.\n\n#Founders #AI #TechScaling`
  },
  {
    label: 'Developer Persona ⚡',
    prompt: 'Senior Backend Engineer — sharing Redis caching tips...',
    result: `⚡ Stop querying Postgres directly for job status counts.\n\nUsing Redis caching keys and atomic locking queues keeps database load low and reduces latency by 90%.\n\n#Redis #Backend #Scaling`
  },
  {
    label: 'Product Leader 💡',
    prompt: 'Product Director — sharing notes on building safety in teams...',
    result: `💡 Great product teams aren't built on rigid features.\n\nThey are built on user empathy, psychological safety, and quick delivery feedback loops.\n\n#Leadership #Management #Product`
  }
];

export function HeroSection() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Sandbox State
  const [prompt, setPrompt]           = useState(TEMPLATES[0].prompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPost, setGeneratedPost] = useState(TEMPLATES[0].result);
  const [hasGenerated, setHasGenerated] = useState(true);

  const handleGetStarted = () =>
    navigate(isAuthenticated ? '/dashboard' : '/login');

  const handleGenerate = () => {
    setIsGenerating(true);
    setHasGenerated(false);
    setTimeout(() => {
      const matched = TEMPLATES.find(t => t.prompt === prompt);
      if (matched) {
        setGeneratedPost(matched.result);
      } else {
        setGeneratedPost(`✨ Custom Generation from your active Career Persona profile:\n\nLinkedPost V2 compiles your customized instructions and target audience definitions to draft matching content.\n\n#LinkedInAuto #CareerPersona`);
      }
      setIsGenerating(false);
      setHasGenerated(true);
    }, 1200);
  };

  return (
    <section className="relative pt-32 pb-28 px-6">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-glow-blue pointer-events-none" />
      <div className="absolute top-20 right-1/4 w-[400px] h-[400px] bg-glow-cyan pointer-events-none" />

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-blue/10 border border-accent-blue/20 mb-8 animate-fade-in">
          <Zap className="w-3.5 h-3.5 text-accent-blue-bright" />
          <span className="text-xs font-semibold text-accent-blue-bright">
            AI-Powered LinkedIn Automation
          </span>
        </div>

        {/* Heading */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-text-primary leading-tight mb-6 animate-slide-up">
          Grow Your LinkedIn
          <br />
          <span className="text-gradient">On Autopilot</span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-sm sm:text-base md:text-lg text-text-muted max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed animate-slide-up opacity-0 px-2"
          style={{ animationDelay: '100ms', animationFillMode: 'forwards' }}
        >
          Generate engaging, AI-crafted posts in your exact professional voice.
          Leverage your custom Career Persona, review draft posts in your queue,
          and publish to LinkedIn instantly.
        </p>

        {/* CTA buttons */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up opacity-0"
          style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}
        >
          <Button onClick={handleGetStarted} size="lg" className="text-base px-8">
            <Sparkles className="w-5 h-5" />
            {isAuthenticated ? 'Go to Dashboard' : 'Start for Free'}
          </Button>
          <a
            href="#features"
            className="text-sm text-text-muted hover:text-text-secondary transition-colors flex items-center gap-1.5 py-3"
          >
            See how it works
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Social proof */}
        <div
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-10 sm:mt-14 animate-slide-up opacity-0"
          style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}
        >
          {PROOF_ITEMS.map((item, i) => (
            <div key={item} className="flex items-center gap-1.5 sm:gap-2">
              {i > 0 && <div className="w-px h-4 bg-border-subtle hidden sm:block -ml-3 sm:-ml-3 mr-0" />}
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-emerald" />
              <span className="text-[11px] sm:text-xs text-text-muted">{item}</span>
            </div>
          ))}
        </div>

        {/* Interactive Dashboard Mockup Sandbox */}
        <div
          className="mt-16 sm:mt-20 relative rounded-2xl border border-border-default bg-bg-surface/50 backdrop-blur-md p-4 sm:p-6 shadow-glow-sm max-w-4xl mx-auto overflow-hidden animate-fade-in group hover:border-accent-blue/30 transition-all duration-300 opacity-0"
          style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}
        >
          {/* Top header bar of the mock window */}
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle mb-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-red/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-accent-amber/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-accent-emerald/60" />
            </div>
            <div className="px-3 py-0.5 rounded bg-bg-base/80 border border-border-subtle text-[9px] text-text-muted font-mono tracking-tight select-none">
              app.linkedpost.com/dashboard
            </div>
            <div className="w-10 h-2" />
          </div>

          {/* Window Content */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            {/* Mock Sidebar */}
            <div className="space-y-1.5 border-r border-border-subtle/50 pr-4 hidden md:block select-none">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-accent-blue/10 border border-accent-blue/20 text-accent-blue-bright text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                <span>AI Post Composer</span>
              </div>
              {[
                { label: 'Career Persona', value: 'Developer' },
                { label: 'Review Queue', count: 5 },
                { label: 'Preferences & Style', active: true },
                { label: 'Linked Accounts', connected: true },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-text-muted hover:text-text-secondary hover:bg-bg-elevated/50 text-xs transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-border-default" />
                    <span>{item.label}</span>
                  </div>
                  {item.value && <span className="text-[10px] bg-bg-elevated px-1.5 py-0.5 rounded font-semibold text-accent-blue-bright/80">{item.value}</span>}
                  {item.count && <span className="text-[10px] bg-bg-elevated px-1.5 py-0.5 rounded font-semibold text-text-muted">{item.count}</span>}
                  {item.connected && <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald" />}
                </div>
              ))}
            </div>

            {/* Mock Composer Panel */}
            <div className="md:col-span-2 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-text-muted">Compose AI Post</label>
                  <span className="text-[10px] text-text-muted">Model: <span className="text-accent-cyan font-semibold">Gemini 1.5 Pro</span></span>
                </div>
                
                {/* Interactive Preset Templates */}
                <div className="flex flex-wrap gap-1.5 select-none">
                  {TEMPLATES.map(t => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => { setPrompt(t.prompt); setGeneratedPost(t.result); setHasGenerated(true); }}
                      className={`text-[9px] px-2 py-0.5 rounded-full border transition-all ${
                        prompt === t.prompt
                          ? 'bg-accent-blue/15 border-accent-blue/40 text-accent-blue-bright font-bold'
                          : 'bg-bg-elevated border-border-subtle text-text-muted hover:text-text-secondary'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Input + Generator Button */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={prompt}
                    onChange={e => { setPrompt(e.target.value); setHasGenerated(false); }}
                    className="flex-1 bg-bg-elevated border border-border-subtle px-3 py-2 rounded-xl text-xs text-text-secondary focus:outline-none focus:border-accent-blue/40"
                  />
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-4 py-2 rounded-xl bg-accent-blue hover:bg-accent-blue-bright text-xs text-white font-semibold flex items-center gap-1.5 shrink-0 shadow-glow-sm transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isGenerating ? 'Composing...' : 'Generate'}</span>
                  </button>
                </div>
              </div>

              {/* Mock AI Output preview */}
              <div className="bg-bg-elevated/40 border border-border-subtle/70 rounded-xl p-4 space-y-3 relative overflow-hidden min-h-[140px] transition-all">
                
                {isGenerating && (
                  <div className="absolute inset-0 bg-bg-surface/80 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2 select-none animate-fade-in z-10">
                    <Sparkles className="w-6 h-6 text-accent-blue-bright animate-spin" />
                    <span className="text-[10px] text-text-muted font-bold tracking-tight">AI is composing post...</span>
                  </div>
                )}

                {hasGenerated && !isGenerating && (
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-accent-emerald/10 border border-accent-emerald/20 text-[9px] font-semibold text-accent-emerald flex items-center gap-1 select-none animate-fade-in">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
                    <span>Draft Ready</span>
                  </div>
                )}
                
                {/* Mock Author info */}
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center text-[10px] font-bold text-white shadow-glow-sm">SC</div>
                  <div>
                    <p className="text-[11px] font-bold text-text-primary leading-none">Shivam Chaudhary</p>
                    <p className="text-[9px] text-text-muted mt-0.5">Backend Developer · Active Session</p>
                  </div>
                </div>

                {/* Mock Post Content */}
                <div className="text-xs text-text-secondary space-y-2 leading-relaxed font-sans min-h-[60px] whitespace-pre-line select-all">
                  {generatedPost}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
