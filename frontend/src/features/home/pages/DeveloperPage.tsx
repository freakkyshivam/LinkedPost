import { Github, Globe, Mail, Linkedin, Code2, ArrowLeft, Cpu, Database, ShieldCheck, Sparkles, Terminal, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../../components/Navbar';
import { HomeFooter } from '../components/HomeFooter';

const SOCIAL_LINKS = [
  {
    href: 'https://github.com/freakkyshivam',
    icon: <Github className="w-4.5 h-4.5" />,
    label: 'GitHub',
    hoverClass: 'hover:text-text-primary hover:border-border-default hover:bg-bg-elevated',
  },
  {
    href: 'https://linkedin.com/in/freakkyshivam',
    icon: <Linkedin className="w-4.5 h-4.5" />,
    label: 'LinkedIn',
    hoverClass: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/30 hover:bg-[#0A66C2]/5',
  },
  {
    href: 'https://freakkyshivam.in',
    icon: <Globe className="w-4.5 h-4.5" />,
    label: 'Portfolio',
    hoverClass: 'hover:text-accent-emerald hover:border-accent-emerald/30 hover:bg-accent-emerald/5',
  },
  {
    href: 'mailto:skc722768@gmail.com',
    icon: <Mail className="w-4.5 h-4.5" />,
    label: 'Email',
    hoverClass: 'hover:text-accent-amber hover:border-accent-amber/30 hover:bg-accent-amber/5',
  },
];

const SKILLS = [
  {
    category: 'Core Backend Languages',
    icon: <Terminal className="w-4 h-4 text-accent-cyan" />,
    tags: ['TypeScript / Node.js', 'JavaScript (Node runtime)', 'SQL (Relational Queries)'],
  },
  {
    category: 'Databases & Caching',
    icon: <Database className="w-4 h-4 text-accent-blue-bright" />,
    tags: ['PostgreSQL', 'Redis Cache', 'Redis Key-Value Storage', 'Data Modeling'],
  },
  {
    category: 'Server Frameworks & APIs',
    icon: <Server className="w-4 h-4 text-accent-emerald" />,
    tags: ['Express.js', 'RESTful API Design', 'OAuth 2.0 Flows', 'Webhooks Handling'],
  },
  {
    category: 'Security & Integrations',
    icon: <Cpu className="w-4 h-4 text-accent-amber" />,
    tags: ['AES-256 Encryption', 'API Key Management', 'OpenAI/Gemini Integration', 'LinkedIn publishing API'],
  },
];

const PROJECT_HIGHLIGHTS = [
  {
    title: 'Token & API Key Encryption Pipeline',
    desc: 'Created an AES-256-CBC encryption service to securely cipher LinkedIn access tokens and external LLM credentials at rest in PostgreSQL databases.',
  },
  {
    title: 'Background Scheduler Queue',
    desc: 'Engineered a highly responsive, background scheduler processing jobs sequentially and publishing queued posts to LinkedIn using Redis storage.',
  },
  {
    title: 'Rate-Limiting & Resend Security',
    desc: 'Built an OTP validation pipeline with automated Redis key expirations and strict 30-second resend limits to prevent API spam.',
  },
  {
    title: 'Clean API Architectures',
    desc: 'Constructed extensible API endpoints with structured JSON schemas, middleware validation (zod), and uniform error handling intercepts.',
  },
];

export function DeveloperPage() {
  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-between pt-16">
      <Navbar />

      <main className="flex-1 py-16 px-6 relative overflow-hidden">
        {/* Glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-glow-blue pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-glow-cyan pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-8">
          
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

          {/* Card 1: Hero Profile */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-accent-blue/15 via-accent-cyan/15 to-accent-emerald/15 rounded-3xl blur-xl opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative bg-bg-surface border border-border-default rounded-3xl p-8 hover:border-border-default transition-all duration-300 shadow-card">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                {/* Avatar */}
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shrink-0 shadow-glow-md">
                  <span className="font-display text-4xl font-extrabold text-white">SC</span>
                </div>

                {/* Profile info */}
                <div className="flex-1 text-center md:text-left space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-accent-cyan uppercase tracking-widest leading-none">
                      Creator & Backend Developer
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-tight">
                      Shivam Chaudhary
                    </h1>
                    <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-accent-cyan font-medium">
                      <Code2 className="w-4 h-4" />
                      <span>Backend Software Engineer</span>
                    </div>
                  </div>

                  <p className="text-sm text-text-secondary leading-relaxed max-w-2xl">
                    I specialize in designing and engineering high-performance server architectures, API systems, and background database schedulers. I focus on optimizing server logic, data validation pipelines, secure encryption systems, and background workers. I built the entire backend infrastructure of <strong>LinkedPost</strong>, including its Redis background publishing schedule queues, OAuth integration middleware, and AES credentials encryption.
                  </p>
                </div>
              </div>

              {/* Connections/Social grid */}
              <div className="grid grid-cols-2 md:flex md:items-center md:justify-start gap-3 mt-8 pt-8 border-t border-border-subtle/50 md:ml-36">
                {SOCIAL_LINKS.map(link => (
                  <a
                    key={link.label}
                    href={link.href}
                    target={link.href.startsWith('mailto') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className={`group/link flex items-center justify-center md:justify-start gap-2
                      px-4 py-3 rounded-2xl
                      bg-bg-overlay border border-border-subtle text-text-secondary
                      transition-all duration-200 ${link.hoverClass}`}
                  >
                    {link.icon}
                    <span className="text-xs font-semibold">{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Grid: Skills & Project Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Box 1: Core Expertise */}
            <div className="bg-bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-cyan" />
                Backend Expertise
              </h2>
              
              <div className="space-y-4">
                {SKILLS.map((skill) => (
                  <div key={skill.category} className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                      {skill.icon}
                      <span>{skill.category}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pl-6">
                      {skill.tags.map((tag) => (
                        <span key={tag} className="text-[10px] bg-bg-elevated border border-border-subtle/70 px-2 py-0.5 rounded-md text-text-muted font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Box 2: System Architecture Feats */}
            <div className="bg-bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent-emerald" />
                System Architecture Feats
              </h2>

              <div className="space-y-4">
                {PROJECT_HIGHLIGHTS.map((item, index) => (
                  <div key={index} className="space-y-1">
                    <h3 className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-blue-bright" />
                      {item.title}
                    </h3>
                    <p className="text-xs text-text-muted leading-relaxed pl-3">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </main>

      <HomeFooter />
    </div>
  );
}
