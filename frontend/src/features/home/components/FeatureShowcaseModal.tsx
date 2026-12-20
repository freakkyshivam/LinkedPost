import { useState, useEffect } from 'react';
import {
  Sparkles, PenSquare, Send, Shield, ChevronLeft, ChevronRight, X, CheckCircle2
} from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface ShowcaseSlide {
  title: string;
  description: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  highlights: string[];
}

interface FeatureShowcaseModalProps {
  open: boolean;
  onClose: () => void;
  /**
   * Optional custom slides list. If not provided, default slides showcasing LinkedPost features will be used.
   * This makes the modal completely customizable by the user to show anything they want!
   */
  customSlides?: ShowcaseSlide[];
}

const DEFAULT_SLIDES: ShowcaseSlide[] = [
  {
    title: "Welcome to LinkedPost V2 🚀",
    badge: "New Release",
    description: "Welcome to the future of LinkedIn personal branding. Automatically generate highly personalized post drafts and schedule them seamlessly.",
    icon: Sparkles,
    iconBg: "bg-accent-blue/10 border-accent-blue/20",
    iconColor: "text-accent-blue-bright",
    highlights: [
      "Context-aware AI generators",
      "Fully personalized content",
      "One-click LinkedIn publish status"
    ]
  },
  {
    title: "Tailored Writing Persona ✍️",
    badge: "Smart AI",
    description: "Configure your career role, domain focus, and posting goals. The AI Content Engine automatically writes in your natural tone, with full Hinglish, emoji, and hashtag preferences.",
    icon: PenSquare,
    iconBg: "bg-accent-cyan/10 border-accent-cyan/20",
    iconColor: "text-accent-cyan",
    highlights: [
      "Custom tones & formatting",
      "Hinglish & English language",
      "Auto emoji & hashtag controls"
    ]
  },
  {
    title: "Email Magic Links ✉️",
    badge: "Instant Review",
    description: "No password login needed. Receive secure, expiring magic review links directly in your inbox. Edit, verify, and publish drafts on the fly from any device.",
    icon: Send,
    iconBg: "bg-purple-500/10 border-purple-500/20",
    iconColor: "text-purple-400",
    highlights: [
      "One-time secure tokens",
      "Mobile-friendly review screen",
      "Instant email notifications"
    ]
  },
  {
    title: "Security & Auto-Publishing 🔒",
    badge: "Enterprise Safety",
    description: "Enable auto-publishing with a custom review window (1 to 72 hours). Secure your login sessions with 2FA TOTP and hashed backup codes.",
    icon: Shield,
    iconBg: "bg-accent-emerald/10 border-accent-emerald/20",
    iconColor: "text-accent-emerald",
    highlights: [
      "Configurable review windows",
      "TOTP Authenticator support",
      "SHA-256 hashed backup codes"
    ]
  }
];

export function FeatureShowcaseModal({ open, onClose, customSlides }: FeatureShowcaseModalProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const slides = customSlides || DEFAULT_SLIDES;

  useEffect(() => {
    if (open) {
      setActiveIdx(0);
      setDontShowAgain(false);
    }
  }, [open]);

  if (!open) return null;

  const handleNext = () => {
    if (activeIdx < slides.length - 1) {
      setActiveIdx(prev => prev + 1);
    } else {
      handleDismiss();
    }
  };

  const handleBack = () => {
    if (activeIdx > 0) {
      setActiveIdx(prev => prev - 1);
    }
  };

  const handleDismiss = () => {
    if (dontShowAgain) {
      localStorage.setItem('lp_feature_showcase_dismissed', 'true');
    }
    onClose();
  };

  const currentSlide = slides[activeIdx];
  const IconComponent = currentSlide.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300"
        onClick={handleDismiss}
      />

      {/* Modal Container */}
      <div className="relative bg-bg-elevated border border-border-default rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up flex flex-col">
        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 z-10 text-text-muted hover:text-text-secondary transition-colors p-2 rounded-xl hover:bg-bg-overlay/40"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Feature Illustration Card */}
        <div className="p-6 pb-2 pt-8 flex flex-col items-center text-center space-y-4 flex-1">
          {/* Animated Icon Container */}
          <div className={cn(
            "w-16 h-16 rounded-2xl border flex items-center justify-center shadow-glow transition-all duration-300 animate-pulse-subtle",
            currentSlide.iconBg
          )}>
            <IconComponent className={cn("w-8 h-8", currentSlide.iconColor)} />
          </div>

          {/* Badge & Title */}
          <div className="space-y-1">
            {currentSlide.badge && (
              <span className={cn(
                "inline-flex text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border",
                currentSlide.iconBg, currentSlide.iconColor
              )}>
                {currentSlide.badge}
              </span>
            )}
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-text-primary mt-1">
              {currentSlide.title}
            </h2>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed max-w-sm">
            {currentSlide.description}
          </p>

          {/* Highlights Checklist */}
          <div className="w-full max-w-sm bg-bg-base/30 border border-border-subtle/50 rounded-2xl p-4 space-y-2.5 text-left mt-3">
            {currentSlide.highlights.map((highlight, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-accent-emerald shrink-0" />
                <span className="text-xs font-medium text-text-primary leading-tight">{highlight}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Navigation Panel */}
        <div className="border-t border-border-subtle/50 p-5 bg-bg-base/20 flex flex-col gap-4">
          {/* Progress dots & Checkbox */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            {/* Don't show again checkbox */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={e => setDontShowAgain(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-border-subtle bg-bg-base text-accent-blue focus:ring-0 cursor-pointer"
              />
              <span className="text-[10px] sm:text-xs font-medium text-text-muted hover:text-text-secondary transition-colors">
                Don't show this again
              </span>
            </label>

            {/* Pagination dots */}
            <div className="flex items-center gap-1.5">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    idx === activeIdx ? "w-6 bg-accent-blue-bright" : "w-1.5 bg-border-default/60 hover:bg-text-dim"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center gap-3">
            {activeIdx > 0 ? (
              <button
                onClick={handleBack}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border border-border-subtle rounded-xl text-text-secondary hover:bg-bg-overlay/20 transition-all"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <button
                onClick={handleDismiss}
                className="flex-1 py-2.5 text-xs font-semibold border border-border-subtle rounded-xl text-text-muted hover:text-text-secondary hover:bg-bg-overlay/20 transition-all"
              >
                Skip Intro
              </button>
            )}

            <button
              onClick={handleNext}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold bg-accent-blue-bright hover:bg-accent-blue text-white rounded-xl shadow-glow-sm hover:shadow-glow transition-all"
            >
              {activeIdx === slides.length - 1 ? "Get Started" : <>Next <ChevronRight className="w-4 h-4" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
