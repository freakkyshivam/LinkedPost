import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import api, { extractErrorMessage } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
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
    <div className="min-h-screen w-full bg-bg-base flex flex-col relative overflow-x-hidden">
      {/* ── Ambient background ── */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[300px] sm:w-[500px] md:w-[700px] h-[300px] sm:h-[500px] bg-glow-blue pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-1/4 right-1/4 w-[250px] sm:w-[350px] h-[250px] sm:h-[350px] bg-glow-cyan pointer-events-none translate-x-1/4 translate-y-1/4" />

      {/* Top Navbar */}
      <header className="h-14 sm:h-16 border-b border-border-subtle bg-bg-base/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 md:px-10 z-20 shrink-0">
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

      {/* Main Content Area - Full screen responsive layout */}
      <main className="flex-1 flex flex-col justify-center px-4 py-6 sm:py-8 sm:px-6 md:px-10 lg:px-12 max-w-5xl mx-auto w-full z-10 animate-fade-in">
        
        {/* Header */}
        <div className="mb-4 sm:mb-6 text-left max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue-bright text-xs font-semibold mb-2 sm:mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Welcome aboard
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-text-primary tracking-tight">
            Create your <span className="text-gradient">Professional Persona</span>
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5 sm:mt-2 leading-relaxed">
            Let's tailor your profile context so LinkedPost can customize your scheduled posts to perfectly mirror your professional background.
          </p>
        </div>

        {/* Form Container */}
        <div className="space-y-5 sm:space-y-6 bg-bg-surface/50 border border-border-subtle/60 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-sm shadow-xl">
          
          {/* Role Selection Grid */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest">Select Your Professional Role</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3 p-0.5">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const isSelected = role === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border text-center transition-all duration-200 cursor-pointer min-h-[76px] sm:min-h-[84px] relative group ${
                      isSelected 
                        ? 'bg-accent-blue/15 border-accent-blue shadow-glow-sm scale-[1.02]' 
                        : 'bg-bg-elevated/40 border-border-subtle hover:border-border-default hover:bg-bg-overlay/60'
                    }`}
                  >
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br ${r.color} flex items-center justify-center mb-1 sm:mb-1.5 border border-border-subtle group-hover:scale-105 transition-transform`}>
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-semibold text-text-primary truncate w-full px-0.5">{r.label}</span>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pt-4 sm:pt-6 border-t border-border-subtle/50">
            <Input
              label="What is your focus area?"
              placeholder="e.g. Frontend Development, Rust Programming, Product Design"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              hint="Key subjects, tools, or niches you post about."
              className="bg-bg-base/20 border-border-subtle text-xs sm:text-sm"
            />
            <Input
              label="What is your primary posting goal?"
              placeholder="e.g. Build personal brand, share technical insights, hire candidates"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              hint="Help us focus the post output strategy."
              className="bg-bg-base/20 border-border-subtle text-xs sm:text-sm"
            />
          </div>

          {/* Action button */}
          <div className="flex flex-col sm:flex-row sm:justify-end pt-4 sm:pt-6 border-t border-border-subtle/50">
            <Button 
              variant="primary" 
              size="lg" 
              onClick={handleSubmit}
              isLoading={isSubmitting}
              disabled={!isValid}
              className="w-full sm:w-64 bg-gradient-to-r from-accent-blue to-[#1e40af] hover:from-accent-blue-bright hover:to-[#2563eb] text-white font-semibold py-3 rounded-xl shadow-glow-md hover:shadow-glow-lg transition-all duration-300 cursor-pointer"
            >
              Complete Setup
            </Button>
          </div>

        </div>
      </main>
    </div>
  );
}
