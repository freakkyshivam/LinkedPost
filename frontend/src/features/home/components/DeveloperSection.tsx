import { Github, Globe, Mail, Linkedin, Code2 } from 'lucide-react';

const SOCIAL_LINKS = [
  {
    href: 'https://github.com/freakkyshivam',
    icon: <Github className="w-4 h-4" />,
    label: 'GitHub',
    hoverClass: 'hover:text-text-primary hover:border-border-default hover:bg-bg-elevated',
  },
  {
    href: 'https://linkedin.com/in/freakkyshivam',
    icon: <Linkedin className="w-4 h-4" />,
    label: 'LinkedIn',
    hoverClass: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/30 hover:bg-[#0A66C2]/5',
  },
  {
    href: 'https://freakkyshivam.in',
    icon: <Globe className="w-4 h-4" />,
    label: 'Portfolio',
    hoverClass: 'hover:text-accent-emerald hover:border-accent-emerald/30 hover:bg-accent-emerald/5',
  },
  {
    href: 'mailto:skc722768@gmail.com',
    icon: <Mail className="w-4 h-4" />,
    label: 'Email',
    hoverClass: 'hover:text-accent-amber hover:border-accent-amber/30 hover:bg-accent-amber/5',
  },
];

export function DeveloperSection() {
  return (
    <section id="developer" className="py-20 px-6 border-t border-border-subtle bg-bg-surface/30">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-accent-emerald uppercase tracking-widest mb-3">
            Built By
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-primary">
            Meet the Developer
          </h2>
        </div>

        {/* Card with glow on hover */}
        <div className="relative group">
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
                  Passionate about building scalable backend systems and turning ideas into
                  production-ready applications.
                </p>
              </div>
            </div>

            {/* Social links */}
            <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-start gap-2 sm:gap-3 mt-6 pt-6 border-t border-border-subtle sm:ml-[104px]">
              {SOCIAL_LINKS.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith('mailto') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className={`group/link flex items-center justify-center sm:justify-start gap-2
                    px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl
                    bg-bg-overlay border border-border-subtle text-text-muted
                    transition-all duration-200 ${link.hoverClass}`}
                >
                  {link.icon}
                  <span className="text-[11px] sm:text-xs font-medium">{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
