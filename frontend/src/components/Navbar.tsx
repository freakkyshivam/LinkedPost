import { useNavigate } from 'react-router-dom';
import { Linkedin, ArrowRight, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';

export function Navbar() {
  const { isAuthenticated, user, redirectToLogin, redirectToRegister, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-bg-base/80 backdrop-blur-md border-b border-border-subtle">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
        
        
        <div
          className="flex items-center gap-2.5 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-9 h-9 bg-accent-blue rounded-xl flex items-center justify-center">
            <Linkedin className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-text-primary tracking-tight">
            LinkedPost
          </span>
        </div>
 
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            
            <>
              {/* User Avatar + Name */}
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-bg-surface border border-border-subtle">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-white">
                    {user.name?.[0] ?? user.name?.[0] ?? '?'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-text-primary leading-none">
                    {user.name ?? user.name}
                  </p>
                  <p className="text-[11px] text-text-muted leading-none mt-0.5">
                    {user.email}
                  </p>
                </div>
              </div>

             
              <Button
                onClick={() => navigate('/dashboard')}
                size="md"
                variant="ghost"
                className="hidden sm:flex"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Button>

              
              <button
                onClick={() => logout()}
                className="flex items-center gap-1.5 text-xs text-text-muted hover:text-accent-red transition-colors px-2 py-2"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            
            <>
              <button
                onClick={redirectToLogin}
                className="text-sm text-text-muted hover:text-text-secondary transition-colors px-3 py-2"
              >
                Sign In
              </button>
              <Button onClick={redirectToRegister} size="md">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}