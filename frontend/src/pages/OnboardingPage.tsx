import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { extractErrorMessage } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { 
  User, Target, Briefcase, Sparkles, Settings, Code, Search, GraduationCap, ArrowLeft, PenTool, Check
} from 'lucide-react';

type Role = 'Student' | 'Developer' | 'Job Seeker' | 'Intern' | 'HR' | 'Founder' | 'Freelancer' | 'Other';

const ROLES: { value: Role; label: string; icon: any; color: string }[] = [
  { value: 'Developer', label: 'Developer', icon: Code, color: 'from-[#3b82f6]/10 to-[#3b82f6]/5 text-[#3b82f6]' },
  { value: 'Founder', label: 'Founder', icon: Briefcase, color: 'from-[#10b981]/10 to-[#10b981]/5 text-[#10b981]' },
  { value: 'Freelancer', label: 'Freelancer', icon: Target, color: 'from-[#f59e0b]/10 to-[#f59e0b]/5 text-[#f59e0b]' },
  { value: 'Job Seeker', label: 'Job Seeker', icon: Search, color: 'from-[#8b5cf6]/10 to-[#8b5cf6]/5 text-[#8b5cf6]' },
  { value: 'Intern', label: 'Intern', icon: Sparkles, color: 'from-[#ec4899]/10 to-[#ec4899]/5 text-[#ec4899]' },
  { value: 'HR', label: 'HR / Recruiter', icon: User, color: 'from-[#06b6d4]/10 to-[#06b6d4]/5 text-[#06b6d4]' },
  { value: 'Student', label: 'Student', icon: GraduationCap, color: 'from-[#14b8a6]/10 to-[#14b8a6]/5 text-[#14b8a6]' },
  { value: 'Other', label: 'Other', icon: Settings, color: 'from-[#6b7280]/10 to-[#6b7280]/5 text-[#6b7280]' },
];

export function OnboardingPage() {
  const { refreshSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Persona State
  const [role, setRole] = useState<Role>('Developer');
  const [focus, setFocus] = useState('');
  const [goal, setGoal] = useState('');

  // Validation
  const isValid = focus.trim().length > 0 && goal.trim().length > 0;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Submit Onboarding Persona details
      await api.post('/api/v2/user/onboarding', {
        role,
        focus: focus.trim(),
        goal: goal.trim(),
      });

      toast('Onboarding completed! Welcome to LinkedPost 🎉', 'success');

      // Refresh user session, updating `is_user_persona` status
      await refreshSession();
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to complete onboarding. Please try again.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen md:h-screen w-screen bg-bg-base flex flex-col relative overflow-y-auto md:overflow-hidden">
      {/* ── Ambient background ── */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[700px] h-[500px] bg-glow-blue pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-glow-cyan pointer-events-none" />

      {/* Top Navbar */}
      <header className="h-14 md:h-16 border-b border-border-subtle bg-bg-base/80 backdrop-blur-md flex items-center justify-between px-4 md:px-10 z-20 shrink-0">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-xs font-semibold text-text-muted hover:text-text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Return Home
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent-blue rounded-lg flex items-center justify-center">
            <PenTool className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-sm font-bold text-text-primary tracking-tight hidden sm:block">LinkedPost</span>
        </div>
      </header>

      {/* Main Content Area - Full screen spacious layout */}
      <main className="flex-1 flex flex-col justify-center px-4 py-6 md:py-4 sm:px-10 md:px-16 lg:px-20 max-w-7xl mx-auto w-full z-10 animate-fade-in">
        
        {/* Header */}
        <div className="mb-4 md:mb-6 text-left max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue-bright text-xs font-semibold mb-2 md:mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Welcome aboard
          </div>
          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-text-primary tracking-tight">
            Create your <span className="text-gradient">Professional Persona</span>
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5 md:mt-2 leading-relaxed">
            Let's tailor your profile context so LinkedPost can customize your scheduled posts to perfectly mirror your professional background.
          </p>
        </div>

        {/* Form Container */}
        <div className="space-y-4 md:space-y-6 bg-bg-surface/50 border border-border-subtle/60 rounded-2xl md:rounded-3xl p-5 md:p-10 backdrop-blur-sm">
          
          {/* Compact Role Selection - horizontally spacious grid */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest">Select Your Professional Role</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 p-1.5 max-h-[190px] lg:max-h-none overflow-y-auto pr-1">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const isSelected = role === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-300 cursor-pointer h-20 relative group ${
                      isSelected 
                        ? 'bg-accent-blue/15 border-accent-blue shadow-glow-sm scale-[1.02]' 
                        : 'bg-bg-elevated/40 border-border-subtle hover:border-border-default hover:bg-bg-overlay/60'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${r.color} flex items-center justify-center mb-1.5 border border-border-subtle group-hover:scale-105 transition-transform`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-text-primary truncate w-full px-1">{r.label}</span>
                    {isSelected && (
                      <div className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-accent-blue rounded-full flex items-center justify-center shadow-glow-sm">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Persona Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pt-4 border-t border-border-subtle/50">
            <Input
              label="What is your focus area?"
              placeholder="e.g. Frontend Development, Rust Programming, Product Design"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              hint="Key subjects, tools, or niches you post about."
              className="bg-bg-base/20 border-border-subtle"
            />
            <Input
              label="What is your primary posting goal?"
              placeholder="e.g. Build personal brand, share technical insights, hire candidates"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              hint="Help us focus the post output strategy."
              className="bg-bg-base/20 border-border-subtle"
            />
          </div>

          {/* Action button */}
          <div className="flex justify-end pt-4 border-t border-border-subtle/50">
            <Button 
              variant="primary" 
              size="lg" 
              onClick={handleSubmit}
              isLoading={isSubmitting}
              disabled={!isValid}
              className="w-full md:w-64 bg-gradient-to-r from-accent-blue to-[#1e40af] hover:from-accent-blue-bright hover:to-[#2563eb] text-white font-semibold py-3 rounded-xl shadow-glow-md hover:shadow-glow-lg transition-all duration-300 cursor-pointer"
            >
              Complete Setup
            </Button>
          </div>

        </div>
      </main>
    </div>
  );
}
