import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Monitor, MapPin, Clock, Lock, LogOut, Linkedin } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
 import { authService } from '../services/auth.service';
import { session } from '@/types';
import { useAuth } from '../../../context/AuthContext';
import { extractErrorMessage } from '../../../lib/api';
export function ActiveSessionPage() {
  const navigate = useNavigate();
  const {refreshSession} = useAuth()
  
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [activeSession, setActiveSession] = useState<session | null>(null);

  const fetchSession = async ()=>{
    try {
      const res = await authService.getActiveSession();
      setActiveSession(res)
    } catch (error) {
      console.error(extractErrorMessage(error, 'Failed to load session'));
      
    }
  }
 
 useEffect(()=>{
  fetchSession()
 }, [])
  
  const device = activeSession?.device || 'Chrome • Windows';
  const ip = activeSession?.ip || '192.168.1.1';
  const startedAgo = activeSession?.started ? new Date(activeSession.started).toLocaleString() : '2 hours ago';

  const handleForceLogin = async () => {
    setIsLoggingOut(true);
    try {
      await authService.terminateOtherSession();
      await refreshSession();
        navigate('/dashboard')
    } catch(error) {
      console.error(extractErrorMessage(error, 'Failed to terminate session'));
       window.location.href = '/';
    }finally{
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base relative overflow-hidden flex flex-col">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.04] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-glow-blue pointer-events-none opacity-50" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-glow-cyan pointer-events-none opacity-30" />

      {/* Top bar — minimal branding */}
      <nav className="relative z-10 flex items-center justify-between px-6 sm:px-8 lg:px-12 h-16 border-b border-border-subtle bg-bg-base/60 backdrop-blur-md">
        <div
          className="flex items-center gap-2.5 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-9 h-9 bg-accent-blue rounded-xl flex items-center justify-center">
            <Linkedin className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-text-primary tracking-tight">
            LinkedPost
          </span>
        </div>
      </nav>

      {/* Main content — fills remaining space */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">

          {/* Lock icon — large, with animated rings */}
          <div className="flex justify-center mb-10 animate-fade-in">
            <div className="relative">
              {/* Outer ring */}
              <div className="absolute -inset-6 rounded-full border border-accent-amber/10 animate-pulse-slow" />
              {/* Middle ring */}
              <div className="absolute -inset-3 rounded-full border border-accent-amber/15" />
              {/* Icon */}
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-accent-amber/15 to-accent-amber/5 border border-accent-amber/25 flex items-center justify-center">
                <Lock className="w-8 h-8 text-accent-amber" />
              </div>
            </div>
          </div>

          {/* Heading — centered, full-width */}
          <div className="text-center mb-12 animate-slide-up">
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-text-primary leading-tight mb-4">
              Session Already Active
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-text-muted leading-relaxed max-w-lg mx-auto">
              Your account is currently in use on another device. You can end that session and continue here.
            </p>
          </div>

          {/* Session details — horizontal cards across the full width */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12 animate-slide-up opacity-0" style={{ animationDelay: '150ms', animationFillMode: 'forwards' }}>
            <SessionInfoCard
              icon={<Monitor className="w-5 h-5 text-accent-blue-bright" />}
              label="Device"
              value={device}
              color="border-accent-blue/20"
            />
            <SessionInfoCard
              icon={<MapPin className="w-5 h-5 text-accent-cyan" />}
              label="IP Address"
              value={ip}
              color="border-accent-cyan/20"
              mono
            />
            <SessionInfoCard
              icon={<Clock className="w-5 h-5 text-accent-amber" />}
              label="Started"
              value={startedAgo}
              color="border-accent-amber/20"
            />
          </div>

          {/* Actions — centered, prominent */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up opacity-0" style={{ animationDelay: '250ms', animationFillMode: 'forwards' }}>
            <Button
              onClick={handleForceLogin}
              isLoading={isLoggingOut}
              size="lg"
              className="w-full sm:w-auto bg-accent-amber hover:bg-amber-500 text-bg-base font-semibold shadow-none hover:shadow-[0_0_24px_rgba(245,158,11,0.3)] text-sm sm:text-base px-8"
            >
              <LogOut className="w-4.5 h-4.5" />
              Logout other device & login here
            </Button>
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto text-text-muted px-8"
            >
              Cancel
            </Button>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 border-t border-border-subtle px-6 py-4 text-center">
        <p className="text-[11px] text-text-dim">
          For your security, LinkedPost allows only one active session at a time.
        </p>
      </div>
    </div>
  );
}

/* ─── Helper ─── */

function SessionInfoCard({
  icon,
  label,
  value,
  color,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  mono?: boolean;
}) {
  return (
    <div className={`group bg-bg-surface border border-border-subtle rounded-2xl p-5 hover:border-border-default transition-all duration-200 ${color}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-bg-overlay border border-border-subtle flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
          {icon}
        </div>
        <span className="text-[11px] text-text-dim uppercase tracking-widest font-medium">{label}</span>
      </div>
      <p className={`text-lg font-semibold text-text-primary truncate ${mono ? 'font-mono text-base' : ''}`}>
        {value}
      </p>
    </div>
  );
}
