import { useNavigate } from 'react-router-dom';
import { Linkedin, Sparkles } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../components/ui/Button';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export function CTASection() {
  const { isAuthenticated, redirectToGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () =>
    navigate(isAuthenticated ? '/dashboard' : '/login');

  return (
    <section className="py-24 px-6 border-t border-border-subtle relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute inset-0 bg-glow-blue opacity-40 pointer-events-none" />

      <div className="relative max-w-2xl mx-auto text-center">
        <div className="w-16 h-16 rounded-2xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center mx-auto mb-6">
          <Linkedin className="w-7 h-7 text-accent-blue-bright" />
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary mb-4">
          Ready to Automate Your LinkedIn?
        </h2>
        <p className="text-sm text-text-muted mb-8 max-w-md mx-auto leading-relaxed">
          Join professionals who save hours every week with AI-powered content creation.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {isAuthenticated ? (
            <Button onClick={handleGetStarted} size="lg" className="text-base px-10">
              <Sparkles className="w-5 h-5" />
              Open Dashboard
            </Button>
          ) : (
            <>
              <Button onClick={handleGetStarted} size="lg" className="text-base px-8">
                <Sparkles className="w-5 h-5" />
                Get Started — It's Free
              </Button>
              <button
                onClick={redirectToGoogle}
                className="flex items-center gap-2.5 px-6 py-3 rounded-xl
                  bg-white text-gray-800 font-semibold text-sm border border-gray-200
                  hover:bg-gray-50 hover:border-gray-300 hover:shadow-md
                  transition-all duration-200 shadow-sm"
              >
                <GoogleIcon />
                Register with Google
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
