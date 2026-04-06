import { useNavigate } from "react-router-dom";
import {
  Linkedin,
  Sparkles,
  Clock,
  Hash,
  ArrowRight,
  Zap,
  Shield,
  BarChart3,
  CheckCircle2,
  Github,
  Globe,
  Mail,
  Code2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Navbar } from "../components/Navbar";

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-bg-base overflow-hidden">
      
      {/* <nav className="sticky top-0 z-50 bg-bg-base/80 backdrop-blur-md border-b border-border-subtle">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
          
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-accent-blue rounded-xl flex items-center justify-center">
              <Linkedin className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-display text-lg font-bold text-text-primary tracking-tight">
              LinkedPost
            </span>
          </div>

          
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button onClick={() => navigate("/dashboard")} size="md">
                Dashboard
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <>
                <button
                  onClick={()=>redirectToLogin()}
                  className="text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2"
                >
                  Sign In
                </button>
                <Button onClick={()=>handleGetStarted()} size="md">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </nav> */}

      <Navbar/>

    
      <section className="relative pt-20 pb-28 px-6">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-glow-blue pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-[400px] h-[400px] bg-glow-cyan pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-blue/10 border border-accent-blue/20 mb-8 animate-fade-in">
            <Zap className="w-3.5 h-3.5 text-accent-blue-bright" />
            <span className="text-xs font-medium text-accent-blue-bright">
              AI-Powered LinkedIn Automation
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-text-primary leading-tight mb-6 animate-slide-up">
            Grow Your LinkedIn
            <br />
            <span className="text-gradient">On Autopilot</span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-text-muted max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed animate-slide-up opacity-0 px-2" style={{ animationDelay: "100ms", animationFillMode: "forwards" }}>
            Generate engaging, AI-crafted posts tailored to your topics.
            Schedule and publish to LinkedIn automatically — 
            all from one beautiful dashboard.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up opacity-0" style={{ animationDelay: "200ms", animationFillMode: "forwards" }}>
            <Button onClick={handleGetStarted} size="lg" className="text-base px-8">
              <Sparkles className="w-5 h-5" />
              {isAuthenticated ? "Go to Dashboard" : "Start for Free"}
            </Button>
            <a
              href="#features"
              className="text-sm text-text-muted hover:text-text-secondary transition-colors flex items-center gap-1.5 py-3"
            >
              See how it works
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Social proof mini bar */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-10 sm:mt-14 animate-slide-up opacity-0" style={{ animationDelay: "400ms", animationFillMode: "forwards" }}>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-emerald" />
              <span className="text-[11px] sm:text-xs text-text-muted">No credit card required</span>
            </div>
            <div className="w-px h-4 bg-border-subtle hidden sm:block" />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-emerald" />
              <span className="text-[11px] sm:text-xs text-text-muted">Set up in 2 minutes</span>
            </div>
            <div className="w-px h-4 bg-border-subtle hidden sm:block" />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-emerald" />
              <span className="text-[11px] sm:text-xs text-text-muted">Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Features Section ───────── */}
      <section id="features" className="py-24 px-6 border-t border-border-subtle">
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-16">
            <p className="text-xs font-semibold text-accent-blue-bright uppercase tracking-widest mb-3">
              Features
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-4">
              Everything You Need to
              <span className="text-gradient"> Dominate LinkedIn</span>
            </h2>
            <p className="text-sm text-text-muted max-w-lg mx-auto">
              From content ideas to publishing — LinkedPost handles the entire workflow so you can focus on building relationships.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              icon={<Sparkles className="w-5 h-5" />}
              title="AI Post Generation"
              description="Generate high-quality LinkedIn posts with GPT-4 or Gemini. Just pick a topic — the AI handles the rest."
              color="bg-accent-blue/10 text-accent-blue-bright border-accent-blue/20"
              delay="0ms"
            />
            <FeatureCard
              icon={<Hash className="w-5 h-5" />}
              title="Topic Management"
              description="Organize your content into topics like 'AI Trends', 'Leadership', or 'Career Tips'. Stay consistent and focused."
              color="bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20"
              delay="80ms"
            />
            <FeatureCard
              icon={<Clock className="w-5 h-5" />}
              title="Auto Scheduling"
              description="Schedule posts to publish at optimal times. Build your personal brand while you sleep."
              color="bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20"
              delay="160ms"
            />
            <FeatureCard
              icon={<BarChart3 className="w-5 h-5" />}
              title="Dashboard Analytics"
              description="Track your posting activity at a glance. See what's posted, pending, and coming up next."
              color="bg-accent-amber/10 text-accent-amber border-accent-amber/20"
              delay="240ms"
            />
            <FeatureCard
              icon={<Shield className="w-5 h-5" />}
              title="Secure API Keys"
              description="Your LinkedIn and AI provider keys are encrypted at rest. Security is built into every layer."
              color="bg-purple-500/10 text-purple-400 border-purple-500/20"
              delay="320ms"
            />
            <FeatureCard
              icon={<Zap className="w-5 h-5" />}
              title="One-Click Setup"
              description="Connect your LinkedIn account and AI provider in minutes. No complicated configuration needed."
              color="bg-accent-red/10 text-accent-red border-accent-red/20"
              delay="400ms"
            />
          </div>
        </div>
      </section>

      {/* ───────── How It Works Section ───────── */}
      <section className="py-24 px-6 border-t border-border-subtle bg-bg-surface/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-semibold text-accent-cyan uppercase tracking-widest mb-3">
              How It Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary">
              Five Steps to LinkedIn Growth
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8 max-w-6xl mx-auto">
            <StepCard
              step="01"
              title="Connect LinkedIn"
              description="Authorize LinkedPost to securely publish generated content to your profile."
            />
            <StepCard
              step="02"
              title="Configure AI API"
              description="Add your OpenAI or Gemini key to start generating high quality posts in your voice."
            />
            <StepCard
              step="03"
              title="Add Your Topics"
              description="Provide the subjects you want to cover such as AI trends, career tips, or leadership."
            />
            <StepCard
              step="04"
              title="Set Scheduler"
              description="Choose frequency (e.g. daily, weekdays) and time for the automation to run."
            />
            <StepCard
              step="05"
              title="Sit Back & Grow"
              description="Posts are generated and published smoothly. Watch your presence grow on autopilot."
            />
          </div>
        </div>
      </section>

      {/* ───────── CTA Section ───────── */}
      <section className="py-24 px-6 border-t border-border-subtle">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center mx-auto mb-6">
            <Linkedin className="w-7 h-7 text-accent-blue-bright" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-4">
            Ready to Automate Your LinkedIn?
          </h2>
          <p className="text-sm text-text-muted mb-8 max-w-md mx-auto leading-relaxed">
            Join professionals who save hours every week with AI-powered content creation.
          </p>
          <Button onClick={handleGetStarted} size="lg" className="text-base px-10">
            <Sparkles className="w-5 h-5" />
            {isAuthenticated ? "Open Dashboard" : "Get Started — It's Free"}
          </Button>
        </div>
      </section>

      {/* ───────── Developer Section ───────── */}
      <section className="py-20 px-6 border-t border-border-subtle bg-bg-surface/30">
        <div className="max-w-2xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-10">
            <p className="text-xs font-semibold text-accent-emerald uppercase tracking-widest mb-3">
              Built By
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-primary">
              Meet the Developer
            </h2>
          </div>

          {/* Developer Card */}
          <div className="relative group">
            {/* Glow effect behind card */}
            <div className="absolute -inset-1 bg-gradient-to-r from-accent-blue/20 via-accent-cyan/20 to-accent-emerald/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative bg-bg-surface border border-border-subtle rounded-2xl p-8 hover:border-border-default transition-all duration-300">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Avatar */}
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shrink-0 shadow-glow-sm">
                  <span className="font-display text-2xl font-extrabold text-white">SC</span>
                </div>

                {/* Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-display text-xl font-bold text-text-primary mb-1">
                    Shivam Chaudhary
                  </h3>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-3">
                    <Code2 className="w-3.5 h-3.5 text-accent-cyan" />
                    <span className="text-sm text-accent-cyan font-medium">Backend Developer</span>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">
                    Passionate about building scalable backend systems and turning ideas into production-ready applications.
                  </p>
                </div>
              </div>

              {/* Social Links */}
              <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-start gap-2 sm:gap-3 mt-6 pt-6 border-t border-border-subtle sm:ml-[104px]">
                <a
                  href="https://github.com/freakkyshivam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-bg-overlay border border-border-subtle text-text-muted hover:text-text-primary hover:border-border-default hover:bg-bg-elevated transition-all duration-200 group/link"
                >
                  <Github className="w-4 h-4 group-hover/link:text-text-primary" />
                  <span className="text-[11px] sm:text-xs font-medium">GitHub</span>
                </a>
                <a
                  href="https://linkedin.com/in/freakkyshivam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-bg-overlay border border-border-subtle text-text-muted hover:text-[#0A66C2] hover:border-[#0A66C2]/30 hover:bg-[#0A66C2]/5 transition-all duration-200 group/link"
                >
                  <Linkedin className="w-4 h-4 group-hover/link:text-[#0A66C2]" />
                  <span className="text-[11px] sm:text-xs font-medium">LinkedIn</span>
                </a>
                <a
                  href="https://freakkyshivam.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-bg-overlay border border-border-subtle text-text-muted hover:text-accent-emerald hover:border-accent-emerald/30 hover:bg-accent-emerald/5 transition-all duration-200 group/link"
                >
                  <Globe className="w-4 h-4 group-hover/link:text-accent-emerald" />
                  <span className="text-[11px] sm:text-xs font-medium">Portfolio</span>
                </a>
                <a
                  href="mailto:skc722768@gmail.com"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-bg-overlay border border-border-subtle text-text-muted hover:text-accent-amber hover:border-accent-amber/30 hover:bg-accent-amber/5 transition-all duration-200 group/link"
                >
                  <Mail className="w-4 h-4 group-hover/link:text-accent-amber" />
                  <span className="text-[11px] sm:text-xs font-medium">Email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Footer ───────── */}
      <footer className="border-t border-border-subtle py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-accent-blue rounded-lg flex items-center justify-center">
              <Linkedin className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-bold text-text-secondary">LinkedPost</span>
          </div>
          <p className="text-xs text-text-dim">
            Built with ❤️ by{" "}
            <a
              href="https://freakkyshivam.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-accent-blue-bright transition-colors"
            >
              Shivam Chaudhary
            </a>
            {" "}· © {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}

// ──────────────────────────────────────────────
// Small helper components used on this page only
// ──────────────────────────────────────────────

function FeatureCard({
  icon,
  title,
  description,
  color,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  delay: string;
}) {
  return (
    <div
      className="group p-6 bg-bg-surface border border-border-subtle rounded-2xl hover:border-border-default transition-all duration-200 animate-slide-up opacity-0"
      style={{ animationDelay: delay, animationFillMode: "forwards" }}
    >
      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${color} group-hover:scale-110 transition-transform duration-200`}>
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-xs text-text-muted leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({
  step,
  title,
  description,
}: {
  step: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-2xl bg-bg-overlay border border-border-subtle flex items-center justify-center mx-auto mb-4">
        <span className="font-display text-lg font-bold text-accent-blue-bright">{step}</span>
      </div>
      <h3 className="text-sm font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-xs text-text-muted leading-relaxed">{description}</p>
    </div>
  );
}
