const STEPS = [
  {
    step: '01',
    title: 'Login & Signup',
    description: 'Create your account or sign in to access your personal dashboard workspace.',
  },
  {
    step: '02',
    title: 'Complete Onboarding',
    description: 'Establish your professional brand by configuring your Career Persona settings.',
  },
  {
    step: '03',
    title: 'Connect LinkedIn',
    description: 'Link your LinkedIn profile securely to authorize direct publication.',
  },
  {
    step: '04',
    title: 'Setup AI Engine Key',
    description: 'Add your Gemini, OpenAI, Claude, or Groq API credentials to enable content drafting.',
  },
  {
    step: '05',
    title: 'Set Preferences (Optional)',
    description: 'Fine-tune auto-publish delays, post style constraints, and review timings.',
  },
  {
    step: '06',
    title: 'Review & Publish',
    description: 'Manage draft queues, polish tone instantly with AI presets, and publish live feed updates.',
  },
];

function StepCard({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="text-center group">
      <div className="w-12 h-12 rounded-2xl bg-bg-overlay border border-border-subtle flex items-center justify-center mx-auto mb-4 group-hover:border-accent-blue/30 group-hover:bg-accent-blue/5 transition-all duration-200">
        <span className="font-display text-lg font-bold text-accent-blue-bright">{step}</span>
      </div>
      <h3 className="text-sm font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-xs text-text-muted leading-relaxed">{description}</p>
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 px-6 border-t border-border-subtle bg-bg-surface/50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs font-semibold text-accent-cyan uppercase tracking-widest mb-3">
            How It Works
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary">
            Six Steps to LinkedIn Growth
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
          {STEPS.map(s => (
            <StepCard key={s.step} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}
