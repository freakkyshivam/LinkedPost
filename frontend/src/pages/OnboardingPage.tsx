import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, extractErrorMessage } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { 
  User, Target, Briefcase, Sparkles, Languages, 
  Settings, PenTool, CheckCircle, ArrowRight, ArrowLeft,
  Smile, Hash, MessageSquare, ChevronDown
} from 'lucide-react';

type Step = 1 | 2;

type Role = 'Student' | 'Developer' | 'Job Seeker' | 'Intern' | 'HR' | 'Founder' | 'Freelancer' | 'Other';
type Tone = 'Professional' | 'Casual' | 'Technical' | 'Storytelling' | 'Motivational' | 'Other';
type PostLength = 'short' | 'medium' | 'long';
type PostLanguage = 'English' | 'Hinglish';

const ROLES: { value: Role; label: string; desc: string; icon: typeof User }[] = [
  { value: 'Developer', label: 'Developer', desc: 'Software engineers, builders & technical creators', icon: PenTool },
  { value: 'Founder', label: 'Founder', desc: 'Entrepreneurs, startup leaders & business owners', icon: Briefcase },
  { value: 'Freelancer', label: 'Freelancer', desc: 'Independent contractors & solo consultants', icon: Target },
  { value: 'Job Seeker', label: 'Job Seeker', desc: 'Looking for the next opportunity in tech', icon: SearchIcon },
  { value: 'Intern', label: 'Intern', desc: 'Learning the ropes and documenting the journey', icon: Sparkles },
  { value: 'HR', label: 'HR / Recruiter', desc: 'Talent acquisition & people operations', icon: User },
  { value: 'Student', label: 'Student', desc: 'Acquiring knowledge and starting out', icon: StudentIcon },
  { value: 'Other', label: 'Other', desc: 'None of the above match your profile', icon: SettingsIcon },
];

function SearchIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75l-2.489-2.489m0 0A6 6 0 1012 18h.008v-.008z" />
    </svg>
  );
}

function StudentIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A5.905 5.905 0 018 3.906M6.72 22.25a.75.75 0 01-.708-.73V18a3 3 0 013-3h6.56a3 3 0 013 3v3.52a.75.75 0 01-.708.73H6.72z" />
    </svg>
  );
}

function SettingsIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.954.26 1.43l-1.297 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.43l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.991l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.645-.869l.213-1.28z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

export function OnboardingPage() {
  const { refreshSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Persona State
  const [role, setRole] = useState<Role>('Developer');
  const [focus, setFocus] = useState('');
  const [goal, setGoal] = useState('');

  // Step 2: Writing Style State
  const [tone, setTone] = useState<Tone>('Professional');
  const [length, setLength] = useState<PostLength>('medium');
  const [language, setLanguage] = useState<PostLanguage>('English');
  const [emojiEnabled, setEmojiEnabled] = useState(false);
  const [hashtagEnabled, setHashtagEnabled] = useState(true);

  // Validation
  const isStep1Valid = focus.trim().length > 0 && goal.trim().length > 0;

  const handleNextStep = () => {
    if (step === 1 && isStep1Valid) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    if (step === 2) {
      setStep(1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // 1. Submit Onboarding Persona details
      await api.post('/api/v2/user/onboarding', {
        role,
        focus: focus.trim(),
        goal: goal.trim(),
      });

      // 2. Submit Writing Style details
      await api.patch('/api/v2/user/writing-style', {
        tone,
        post_length: length,
        post_language: language,
        emoji_enabled: emojiEnabled,
        hashtag_enabled: hashtagEnabled,
      });

      toast('Onboarding completed! Welcome to LinkedPost 🎉', 'success');

      // 3. Refresh user session, updating `is_user_profile` status
      await refreshSession();
      
      // 4. Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to complete onboarding. Please try again.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base bg-grid-pattern flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-glow-blue opacity-50 pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-[300px] h-[300px] bg-glow-cyan opacity-30 pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-3xl bg-bg-surface border border-border-subtle rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col md:flex-row">
        
        {/* Sidebar Info Section */}
        <div className="md:w-72 bg-bg-overlay border-r border-border-subtle p-6 flex flex-col justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-accent-blue rounded-lg flex items-center justify-center">
                <PenTool className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-text-primary tracking-tight">LinkedPost</span>
            </div>

            <h2 className="font-display text-xl font-bold text-text-primary leading-tight mb-2">
              Setup Your Space
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Help us customize your scheduled posts to perfectly mirror your professional background and preferred writing tone.
            </p>
          </div>

          {/* Progress Indicators */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold border transition-all duration-300 ${
                step === 1 
                  ? 'bg-accent-blue/10 border-accent-blue text-accent-blue-bright shadow-glow-sm' 
                  : 'bg-bg-elevated border-accent-emerald/20 text-accent-emerald'
              }`}>
                {step > 1 ? <CheckCircle className="w-4 h-4" /> : '1'}
              </div>
              <div>
                <p className={`text-xs font-semibold ${step === 1 ? 'text-text-primary' : 'text-text-secondary'}`}>Professional Persona</p>
                <p className="text-[10px] text-text-muted">Define your background</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold border transition-all duration-300 ${
                step === 2 
                  ? 'bg-accent-blue/10 border-accent-blue text-accent-blue-bright shadow-glow-sm' 
                  : 'bg-bg-elevated border-border-subtle text-text-muted'
              }`}>
                2
              </div>
              <div>
                <p className={`text-xs font-semibold ${step === 2 ? 'text-text-primary' : 'text-text-muted'}`}>Writing Preference</p>
                <p className="text-[10px] text-text-muted">Tone, length & formatting</p>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-border-subtle text-[10px] text-text-muted">
            You can modify all these settings later in your profile.
          </div>
        </div>

        {/* Form Content Section */}
        <div className="flex-1 p-6 md:p-8 flex flex-col justify-between min-h-[480px]">
          <div>
            {/* Step 1: Persona Form */}
            {step === 1 && (
              <div className="space-y-5 animate-slide-up">
                <div>
                  <h3 className="text-base font-bold text-text-primary">What describes your current role?</h3>
                  <p className="text-xs text-text-secondary mt-0.5">We will style the post generation context around this role.</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {ROLES.map((r) => {
                    const Icon = r.icon;
                    const isSelected = role === r.value;
                    return (
                      <button
                        key={r.value}
                        onClick={() => setRole(r.value)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                          isSelected 
                            ? 'bg-accent-blue/10 border-accent-blue text-text-primary shadow-glow-sm' 
                            : 'bg-bg-elevated border-border-subtle hover:border-border-default hover:bg-bg-overlay'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                          isSelected ? 'bg-accent-blue/20 border-accent-blue/40 text-accent-blue-bright' : 'bg-bg-overlay border-border-subtle text-text-muted'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text-primary truncate">{r.label}</p>
                          <p className="text-[9px] text-text-muted leading-tight mt-0.5 line-clamp-2">{r.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3.5">
                  <Input
                    label="What is your focus area?"
                    placeholder="e.g. Frontend Development, Rust Programming, Product Design"
                    value={focus}
                    onChange={(e) => setFocus(e.target.value)}
                    hint="Key subjects, tools, or niches you post about."
                  />
                  <Input
                    label="What is your primary posting goal?"
                    placeholder="e.g. Build personal brand, share technical insights, hire candidates"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    hint="Help us focus the post output strategy."
                  />
                </div>
              </div>
            )}

            {/* Step 2: Writing Style Form */}
            {step === 2 && (
              <div className="space-y-6 animate-slide-up">
                <div>
                  <h3 className="text-base font-bold text-text-primary">Configure Your Writing Signature</h3>
                  <p className="text-xs text-text-secondary mt-0.5">Control post length, language style, formatting details, and tone.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Tone selection */}
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">Writing Tone</label>
                    <div className="relative">
                      <select
                        value={tone}
                        onChange={(e) => setTone(e.target.value as Tone)}
                        className="w-full h-10 rounded-lg bg-bg-elevated border border-border-subtle px-3 pr-8 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue/20 focus:border-accent-blue/40 appearance-none cursor-pointer"
                      >
                        <option value="Professional">Professional</option>
                        <option value="Casual">Casual</option>
                        <option value="Technical">Technical</option>
                        <option value="Storytelling">Storytelling</option>
                        <option value="Motivational">Motivational</option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Language */}
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">Language</label>
                    <div className="relative">
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as PostLanguage)}
                        className="w-full h-10 rounded-lg bg-bg-elevated border border-border-subtle px-3 pr-8 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue/20 focus:border-accent-blue/40 appearance-none cursor-pointer"
                      >
                        <option value="English">English</option>
                        <option value="Hinglish">Hinglish</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Length */}
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Ideal Post Length</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['short', 'medium', 'long'] as PostLength[]).map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => setLength(len)}
                          className={`py-2 rounded-lg border text-xs font-medium capitalize cursor-pointer transition-all duration-150 ${
                            length === len 
                              ? 'bg-accent-blue/10 border-accent-blue text-accent-blue-bright shadow-glow-sm' 
                              : 'bg-bg-elevated border-border-subtle hover:border-border-default text-text-secondary'
                          }`}
                        >
                          {len}
                          <span className="block text-[8px] text-text-muted font-normal mt-0.5">
                            {len === 'short' && '< 80 words'}
                            {len === 'medium' && '100-150 words'}
                            {len === 'long' && '180-250 words'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Formatting Toggles */}
                <div className="space-y-3 pt-2 border-t border-border-subtle">
                  <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider">Formatting Rules</h4>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated border border-border-subtle">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#f59e0b]/10 border border-[#f59e0b]/20 flex items-center justify-center text-[#f59e0b]">
                        <Smile className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-text-primary">Enable Emojis</p>
                        <p className="text-[10px] text-text-muted">Insert expressive, natural emojis in generated posts.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEmojiEnabled(!emojiEnabled)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                        emojiEnabled ? 'bg-accent-emerald' : 'bg-border-strong'
                      }`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${emojiEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated border border-border-subtle">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#3b82f6]/10 border border-[#3b82f6]/20 flex items-center justify-center text-[#3b82f6]">
                        <Hash className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-text-primary">Append Hashtags</p>
                        <p className="text-[10px] text-text-muted">Include 3-4 highly relevant hashtags at the bottom.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHashtagEnabled(!hashtagEnabled)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                        hashtagEnabled ? 'bg-accent-emerald' : 'bg-border-strong'
                      }`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${hashtagEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-border-subtle mt-4">
            {step === 2 ? (
              <Button variant="ghost" size="md" onClick={handlePrevStep} disabled={isSubmitting}>
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
              </Button>
            ) : (
              <div /> // Spacer
            )}

            {step === 1 ? (
              <Button 
                variant="primary" 
                size="md" 
                onClick={handleNextStep}
                disabled={!isStep1Valid}
                className="w-28"
              >
                Next <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            ) : (
              <Button 
                variant="primary" 
                size="md" 
                onClick={handleSubmit}
                isLoading={isSubmitting}
                className="w-32"
              >
                Complete
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
