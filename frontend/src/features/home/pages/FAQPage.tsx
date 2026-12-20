import { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../../components/Navbar';
import { HomeFooter } from '../components/HomeFooter';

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
