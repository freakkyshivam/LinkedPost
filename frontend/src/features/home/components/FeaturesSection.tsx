import { Sparkles, Clock, Zap, Shield, BarChart3, Linkedin } from 'lucide-react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  delay: string;
}

function FeatureCard({ icon, title, description, color, delay }: FeatureCardProps) {
  return (
    <div
      className="group p-6 bg-bg-surface border border-border-subtle rounded-2xl hover:border-border-default transition-all duration-200 animate-slide-up opacity-0"
      style={{ animationDelay: delay, animationFillMode: 'forwards' }}
    >
      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${color} group-hover:scale-110 transition-transform duration-200`}>
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-xs text-text-muted leading-relaxed">{description}</p>
    </div>
  );
}

const FEATURES = [
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: 'AI User Persona Engine',
    description: 'Generate high-quality LinkedIn posts in your exact professional voice. AI configures to your role, goals, and target audience.',
    color: 'bg-accent-blue/10 text-accent-blue-bright border-accent-blue/20',
    delay: '0ms',
  },
  {
    icon: <Zap className="w-5 h-5" />,
    title: 'Instant AI Polish',
    description: 'Polish and refine your posts instantly. One-click presets to make posts Professional, Casual, Disruptive, or add structuring emojis.',
    color: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    delay: '80ms',
  },
  {
    icon: <Clock className="w-5 h-5" />,
    title: 'Draft Review Queue',
    description: 'Complete control before publishing. Content goes to draft first, letting you edit, approve, or reschedule before it hits LinkedIn.',
    color: 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20',
    delay: '160ms',
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    title: 'Unified Dashboard',
    description: 'A clean, modern control center. Track your publication count, system health states, and writing style settings at a glance.',
    color: 'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
    delay: '240ms',
  },
  {
    icon: <Shield className="w-5 h-5" />,
    title: 'Secure API Keys',
    description: 'Your LinkedIn and AI provider credentials are fully encrypted at rest. Out-of-the-box integration with OpenAI, Gemini, Claude, and Groq.',
    color: 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20',
    delay: '320ms',
  },
  {
    icon: <Linkedin className="w-5 h-5" />,
    title: 'Real-time LinkedIn Sync',
    description: 'Delete posts directly from the app to synchronize and remove them from your active LinkedIn feed instantly.',
    color: 'bg-accent-red/10 text-accent-red border-accent-red/20',
    delay: '400ms',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-6 border-t border-border-subtle">
      <div className="max-w-5xl mx-auto">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(f => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}
