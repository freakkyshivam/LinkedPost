import { Link } from 'react-router-dom';
import { Linkedin, Github, Globe, Mail } from 'lucide-react';

export function HomeFooter() {
  return (
    <footer className="border-t border-border-subtle bg-bg-surface/10 py-16 px-6 relative overflow-hidden">
      {/* Subtle footer glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[150px] bg-glow-blue/10 pointer-events-none rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 pb-12">
          
          {/* Column 1: Brand details */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-accent-blue rounded-xl flex items-center justify-center shadow-glow-sm">
                <Linkedin className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-text-primary tracking-tight">
                LinkedPost
              </span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed max-w-sm">
              Generate engaging, AI-crafted posts tailored to your custom topics. Schedule and publish automatically to LinkedIn to build your brand on autopilot.
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Product
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/#features" className="text-text-secondary hover:text-accent-blue-bright transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="text-text-secondary hover:text-accent-blue-bright transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/docs" className="text-text-secondary hover:text-accent-blue-bright transition-colors">
                  API Docs
                </Link>
              </li>
              <li>
                <Link to="/workflows" className="text-text-secondary hover:text-accent-blue-bright transition-colors">
                  Core Workflows
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-text-secondary hover:text-accent-blue-bright transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/developer" className="text-text-secondary hover:text-accent-blue-bright transition-colors">
                  Meet the Developer
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Developer */}
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Developer Info
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://github.com/freakkyshivam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors"
                >
                  <Github className="w-3.5 h-3.5 text-text-muted" />
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/freakkyshivam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 text-text-muted" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="https://freakkyshivam.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-text-muted" />
                  Portfolio
                </a>
              </li>
              <li>
                <a
                  href="mailto:skc722768@gmail.com"
                  className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-text-muted" />
                  Email Support
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright row */}
        <div className="border-t border-border-subtle/40 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-text-dim">
          <p>
            © {new Date().getFullYear()} LinkedPost. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5">
            <span>Built with ❤️ by</span>
            <a
              href="https://freakkyshivam.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-accent-blue-bright transition-colors font-medium"
            >
              Shivam Chaudhary
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
