import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-border-subtle/50 py-4 transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left gap-4 py-2 hover:text-text-primary text-text-secondary transition-colors group"
      >
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-4 h-4 text-accent-blue-bright shrink-0 group-hover:scale-110 transition-transform" />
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
          isOpen ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="text-xs text-text-muted leading-relaxed pl-6.5 pb-2">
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
    answer: 'We prioritize your security. LinkedPost uses official LinkedIn OAuth flows to securely connect your profile. We never store your password, and access tokens are encrypted at rest using industry-standard AES-256 encryption.',
  },
  {
    question: 'Which AI models are supported, and do I need my own keys?',
    answer: 'LinkedPost supports a wide range of state-of-the-art AI engines, including Google Gemini, OpenAI GPT-4, Anthropic Claude, and Groq. You configure your own API keys directly in settings to only pay base costs without markup.',
  },
  {
    question: 'How does the AI learn to write in my specific voice?',
    answer: 'LinkedPost V2 utilizes a Career Persona Engine. You define your professional background, target audience, and writing instructions. The AI references this profile to draft posts that match your voice and expertise.',
  },
  {
    question: 'How does the auto-publishing queue work?',
    answer: 'The system schedules posts to your queue as drafts. You can review them, manually make edits, use one-click AI Polish presets (Professional, Casual, Shorten, Emojis) to refine them, and publish when ready.',
  },
  {
    question: 'Can I delete posts from LinkedIn via the dashboard?',
    answer: 'Yes. Deleting any published post within the LinkedPost dashboard automatically synchronizes with LinkedIn, permanently removing it from your profile feed in real-time.',
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-24 px-6 border-t border-border-subtle bg-bg-surface/10 relative overflow-hidden">
      {/* Background glow overlay */}
      <div className="absolute bottom-0 right-1/3 w-[300px] h-[300px] bg-glow-blue/20 pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <p className="text-xs font-semibold text-accent-blue-bright uppercase tracking-widest mb-3">
            FAQ
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-4">
            Got Questions?
            <span className="text-gradient"> We Have Answers</span>
          </h2>
          <p className="text-sm text-text-muted max-w-md mx-auto">
            Everything you need to know about setting up your LinkedIn automation.
          </p>
        </div>

        <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-card">
          <div className="divide-y divide-border-subtle/30">
            {FAQS.map((faq, index) => (
              <FAQItem key={index} {...faq} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
