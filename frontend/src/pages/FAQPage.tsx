import { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { HomeFooter } from '../components/home/HomeFooter';

interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-border-subtle/50 py-5 transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left gap-4 py-2 hover:text-text-primary text-text-secondary transition-colors group"
      >
        <div className="flex items-center gap-3">
          <HelpCircle className="w-4.5 h-4.5 text-accent-blue-bright shrink-0 group-hover:scale-110 transition-transform" />
          <span className="text-sm font-semibold tracking-tight">{question}</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-text-muted transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-text-primary' : ''
          }`}
        />
      </button>
      
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100 mt-2.5' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed pl-7.5 pb-2">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  {
    question: 'How secure is my LinkedIn account connection?',
    answer: 'We prioritize your security. LinkedPost uses official LinkedIn authorization flows to post on your behalf. We never see your password, and all authorization tokens are encrypted at rest using AES-256 encryption.',
  },
  {
    question: 'Do I need my own OpenAI or Gemini API keys?',
    answer: 'Yes, you can easily configure your own API keys for OpenAI (GPT-4) or Google (Gemini) in your settings page. This gives you complete control over your content generation limits and cost without any markup fees.',
  },
  {
    question: 'Is there a free tier or trial?',
    answer: 'Yes! You can start using LinkedPost for free. The free plan allows you to manage up to 2 topics, schedule up to 3 posts in your queue, and connect your own API keys at no cost.',
  },
  {
    question: 'Can I set specific posting schedules for different topics?',
    answer: 'Absolutely. Our advanced Auto Scheduler allows you to configure specific times and frequencies (like weekdays only or every custom hour interval) to publish your topics automatically in a queue.',
  },
  {
    question: 'How does the AI preserve my personal writing voice?',
    answer: 'When configuring a topic, you can specify custom rules, formats, and context templates. The AI reads this instruction context to generate posts aligned precisely with your tone, expertise, and hashtags.',
  },
];

export function FAQPage() {
  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-between pt-16">
      <Navbar />

      <main className="flex-1 py-16 px-6 relative overflow-hidden">
        {/* Glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[500px] bg-glow-blue pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />

        <div className="max-w-3xl mx-auto relative z-10 space-y-6">
          {/* Back button */}
          <div className="flex justify-start">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to homepage
            </Link>
          </div>

          {/* Heading */}
          <div className="text-center sm:text-left py-4">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Frequently Asked Questions
            </h1>
            <p className="text-sm text-text-muted mt-2">
              Find answers to common questions about setting up and automating your LinkedIn presence.
            </p>
          </div>

          {/* Content Card */}
          <div className="bg-bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-card">
            <div className="divide-y divide-border-subtle/30">
              {FAQS.map((faq, index) => (
                <FAQItem key={index} {...faq} />
              ))}
            </div>
          </div>
        </div>
      </main>

      <HomeFooter />
    </div>
  );
}
