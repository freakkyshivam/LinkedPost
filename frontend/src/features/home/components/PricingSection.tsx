import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function PricingSection() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isYearly, setIsYearly] = useState(false);

  const handleAction = () => {
    navigate(isAuthenticated ? '/dashboard' : '/login');
  };

  const PLANS = [
    {
      name: 'Starter',
      priceMonthly: 0,
      priceYearly: 0,
      description: 'Ideal for getting started and exploring LinkedIn automation.',
      features: [
        'Up to 2 active topics',
        'Queue up to 3 scheduled posts',
        'Connect your own AI API keys',
        'Standard post generation speed',
        'Basic scheduling frequency',
      ],
      buttonText: 'Start for Free',
      popular: false,
    },
    {
      name: 'Professional',
      priceMonthly: 19,
      priceYearly: 15,
      description: 'Perfect for content creators looking to grow their audience.',
      features: [
        'Unlimited active topics',
        'Unlimited scheduled queue',
        'Managed AI keys (optional)',
        'Priority content generation',
        'Advanced scheduler (weekdays, hourly)',
        'Connect up to 3 LinkedIn accounts',
        'Priority email support',
      ],
      buttonText: 'Get Professional',
      popular: true,
    },
    {
      name: 'Agency',
      priceMonthly: 49,
      priceYearly: 39,
      description: 'For agencies managing multiple personal brands.',
      features: [
        'Everything in Professional',
        'Connect up to 10 LinkedIn accounts',
        'Multi-member workspace support',
        'PDF analytics export reports',
        'Custom AI voice fine-tuning templates',
        '24/7 dedicated chat support',
      ],
      buttonText: 'Get Agency',
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 px-6 border-t border-border-subtle relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-glow-blue pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-glow-cyan pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <p className="text-xs font-semibold text-accent-blue-bright uppercase tracking-widest mb-3">
            Pricing Plans
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-4">
            Affordable Plans for
            <span className="text-gradient"> Every Creator</span>
          </h2>
          <p className="text-sm text-text-muted max-w-md mx-auto">
            Choose the perfect plan to automate your LinkedIn presence. Start free, upgrade when you need to.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className={`text-xs font-medium transition-colors ${!isYearly ? 'text-text-primary' : 'text-text-muted'}`}>
              Monthly
            </span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className="w-10 h-6 rounded-full bg-bg-surface border border-border-subtle p-0.5 relative transition-colors focus:outline-none"
              aria-label="Toggle billing cycle"
            >
              <div
                className={`w-4 h-4 rounded-full bg-accent-blue-bright shadow transition-transform duration-200 ${
                  isYearly ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-medium transition-colors ${isYearly ? 'text-text-primary' : 'text-text-muted'}`}>
                Yearly
              </span>
              <span className="text-[10px] font-bold text-accent-emerald bg-accent-emerald/10 border border-accent-emerald/20 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                Save 20%
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
          {PLANS.map((plan) => {
            const price = isYearly ? plan.priceYearly : plan.priceMonthly;
            return (
              <div
                key={plan.name}
                className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 transition-all duration-300 ${
                  plan.popular
                    ? 'bg-bg-surface border-2 border-accent-blue shadow-glow-sm scale-105 z-10'
                    : 'bg-bg-surface/60 border border-border-subtle hover:border-border-default'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent-blue text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-glow-sm">
                    <Sparkles className="w-3 h-3" />
                    Most Popular
                  </div>
                )}

                <div>
                  <h3 className="font-display text-lg font-bold text-text-primary mb-1">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-text-muted mb-6">
                    {plan.description}
                  </p>

                  <div className="flex items-baseline gap-1.5 mb-6">
                    <span className="font-display text-4xl font-extrabold text-text-primary">
                      ${price}
                    </span>
                    <span className="text-xs text-text-muted">
                      / month
                    </span>
                  </div>

                  <ul className="space-y-3.5 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <div className="w-4 h-4 rounded-full bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 text-accent-blue-bright" />
                        </div>
                        <span className="text-xs text-text-secondary leading-normal">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={handleAction}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    plan.popular
                      ? 'bg-accent-blue hover:bg-accent-blue-bright text-white shadow-glow-sm'
                      : 'bg-bg-elevated border border-border-subtle hover:border-border-default text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
