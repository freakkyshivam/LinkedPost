import { useState } from 'react';
import { ArrowLeft, BookOpen, Key, Lock, FileText, Settings, Sparkles, Terminal, Shield, RefreshCw, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { HomeFooter } from '../components/home/HomeFooter';

interface Endpoint {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  desc: string;
  auth: string;
  requestBody?: string;
  responseBody: string;
}

const V2_ENDPOINTS: Record<string, Endpoint[]> = {
  'Auth & 2FA': [
    {
      method: 'GET',
      path: '/api/v2/auth/google',
      desc: 'Initiate Google OAuth authentication flow redirect. Redirects the client to Google accounts consent screen.',
      auth: 'None',
      responseBody: '// Redirects client browser to Google accounts flow',
    },
    {
      method: 'GET',
      path: '/api/v2/auth/google/callback',
      desc: 'OAuth callback redirection handler from Google. Validates authorization codes and generates cookie sessions.',
      auth: 'None',
      responseBody: JSON.stringify({ success: true, user: { id: 'usr_23', name: 'Shivam Chaudhary' } }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/auth/2fa/setup',
      desc: 'Generate a new QR code base64 URI and secret key to register a multi-factor authenticator app.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, secret: 'KVKVE43V...', qrCodeUrl: 'data:image/png;base64,...' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/auth/2fa/setup/verify',
      desc: 'Verify the initial 2FA token from the authenticator app and enable 2FA for the account.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ code: '123456' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'Two-factor authentication enabled successfully', backupCodes: ['ABCD-1234', 'EFGH-5678'] }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/auth/2fa/disable',
      desc: 'Disable two-factor authentication. Requires providing a valid security code or email OTP.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ code: '123456' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'Two-factor authentication disabled' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/auth/2fa/disable/request-otp',
      desc: 'Request an email verification OTP to disable 2FA when the authenticator app is lost.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, msg: 'OTP sent to registered email address' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/auth/2fa/login/verify',
      desc: 'Verify security code during login state when 2FA is active.',
      auth: 'None',
      requestBody: JSON.stringify({ code: '123456' }, null, 2),
      responseBody: JSON.stringify({ success: true, user: { id: 'usr_23', name: 'Shivam Chaudhary' } }, null, 2),
    },
  ],
  'User Settings': [
    {
      method: 'GET',
      path: '/api/v2/user/me',
      desc: 'Retrieve current authenticated session user details and active 2FA states.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ id: 'usr_23', name: 'Shivam Chaudhary', email: 'skc722768@gmail.com', isTwoFaEnabled: true }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/user/set-password/request-otp',
      desc: 'Send an email verification code (Crockford Base32) to set a password for OAuth-only users.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, msg: 'Verification OTP sent to email' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v2/user/set-password',
      desc: 'Configure password for the first time using the email verification code.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ password: 'newSecurePassword123', otp: 'A2D3F5G7' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'Password configured successfully' }, null, 2),
    },
    {
      method: 'PATCH',
      path: '/api/v2/user/update-password',
      desc: 'Update password for standard users. Supports both current-password confirmation or email-OTP authentication.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ currentPassword: 'oldPassword123', newPassword: 'newSecurePassword123', otp: 'A2D3F5G7' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'Password updated successfully' }, null, 2),
    },
  ],
};

const V1_ENDPOINTS: Record<string, Endpoint[]> = {
  'Auth & Session': [
    {
      method: 'GET',
      path: '/api/v1/auth/google',
      desc: 'Legacy Google OAuth consent redirect.',
      auth: 'None',
      responseBody: '// Redirects user to Google OAuth consent screen',
    },
    {
      method: 'GET',
      path: '/api/v1/auth/linkedin',
      desc: 'Initiate LinkedIn Sign-In authorization flow.',
      auth: 'None',
      responseBody: '// Redirects client to LinkedIn auth dialog',
    },
    {
      method: 'GET',
      path: '/api/v1/auth/linkedin/connect',
      desc: 'Connect a LinkedIn profile page to an existing user session.',
      auth: 'Cookie Session (requireToken)',
      responseBody: '// Redirects to LinkedIn connect screen',
    },
    {
      method: 'GET',
      path: '/api/v1/auth/logout',
      desc: 'Destroys session cookies and terminates the active session.',
      auth: 'None',
      responseBody: JSON.stringify({ success: true, msg: 'Logged out successfully' }, null, 2),
    },
    {
      method: 'GET',
      path: '/api/v1/auth/active-session',
      desc: 'Inspect if active session conflicts exist for the user.',
      auth: 'None',
      responseBody: JSON.stringify({ success: true, isSessionActive: false }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v1/auth/terminate-other',
      desc: 'Forces logout of all other active session locations for this account.',
      auth: 'None',
      responseBody: JSON.stringify({ success: true, msg: 'Other sessions terminated' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v1/auth/refresh',
      desc: 'Request a session refresh token validation.',
      auth: 'None',
      responseBody: JSON.stringify({ success: true, msg: 'Session refreshed' }, null, 2),
    },
  ],
  'User & Topics': [
    {
      method: 'GET',
      path: '/api/v1/user/me',
      desc: 'Retrieve basic user profile info.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ id: 'usr_23', name: 'Shivam Chaudhary', email: 'skc722768@gmail.com' }, null, 2),
    },
    {
      method: 'PATCH',
      path: '/api/v1/user/me',
      desc: 'Update user profile details.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ name: 'Shivam C.' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'Profile updated' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v1/user/topics',
      desc: 'Add a new automated content topic configuration.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ name: 'Tech trends', rules: 'Write professionally, use emojis' }, null, 2),
      responseBody: JSON.stringify({ success: true, topic: { id: 'top_1', name: 'Tech trends', rules: '...' } }, null, 2),
    },
    {
      method: 'GET',
      path: '/api/v1/user/topics',
      desc: 'List all topics configured under the user.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify([{ id: 'top_1', name: 'Tech trends', rules: '...' }], null, 2),
    },
    {
      method: 'DELETE',
      path: '/api/v1/user/topics/:id',
      desc: 'Remove a topic configuration.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, msg: 'Topic removed' }, null, 2),
    },
  ],
  'Keys Manager': [
    {
      method: 'POST',
      path: '/api/v1/user/keys',
      desc: 'Store and encrypt provider keys (OpenAI API key or Gemini API key).',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ provider: 'openai', key: 'sk-proj-...' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'API Key stored successfully' }, null, 2),
    },
    {
      method: 'GET',
      path: '/api/v1/user/keys',
      desc: 'Retrieve presence status of API keys.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ hasOpenAiKey: true, hasGeminiKey: false }, null, 2),
    },
  ],
  'Posts Engine': [
    {
      method: 'GET',
      path: '/api/v1/user/posts',
      desc: 'List all compiled posts history (both published and drafts).',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify([{ id: 'pst_12', content: 'LinkedIn post content...', status: 'published' }], null, 2),
    },
    {
      method: 'GET',
      path: '/api/v1/user/posts/:id',
      desc: 'Get details of a single post draft.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ id: 'pst_12', content: 'LinkedIn post content...', status: 'published' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v1/user/posts/:id/publish',
      desc: 'Trigger manual publishing queue dispatch to LinkedIn for a specific post draft.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, linkedinPostId: 'urn:li:share:...' }, null, 2),
    },
    {
      method: 'DELETE',
      path: '/api/v1/user/posts/:id',
      desc: 'Delete a post draft from history.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, msg: 'Post deleted' }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v1/user/posts/generate',
      desc: 'Manually trigger a one-off AI post generation using a specific topic.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ topicId: 'top_1' }, null, 2),
      responseBody: JSON.stringify({ success: true, post: { id: 'pst_14', content: 'Manual generated text' } }, null, 2),
    },
    {
      method: 'POST',
      path: '/api/v1/user/posts',
      desc: 'Manually publish raw text directly to LinkedIn.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ content: 'Direct post text without AI generation' }, null, 2),
      responseBody: JSON.stringify({ success: true, linkedinPostId: 'urn:li:share:...' }, null, 2),
    },
  ],
  'Automation': [
    {
      method: 'POST',
      path: '/api/v1/automation/topics/:id/schedule',
      desc: 'Register a topic with the Redis Cron background worker scheduler to automate postings.',
      auth: 'Cookie Session (requireToken)',
      requestBody: JSON.stringify({ schedule: '0 9 * * 1-5' }, null, 2),
      responseBody: JSON.stringify({ success: true, msg: 'Scheduler activated' }, null, 2),
    },
    {
      method: 'DELETE',
      path: '/api/v1/automation/topics/:id/schedule',
      desc: 'Unregister a topic from the automated Redis Cron background scheduler.',
      auth: 'Cookie Session (requireToken)',
      responseBody: JSON.stringify({ success: true, msg: 'Scheduler removed' }, null, 2),
    },
  ],
};

export function DocsPage() {
  const [apiVersion, setApiVersion] = useState<'v2' | 'v1'>('v2');
  const [activeCategory, setActiveCategory] = useState<string>('Auth & 2FA');

  const currentEndpoints = apiVersion === 'v2' ? V2_ENDPOINTS : V1_ENDPOINTS;

  const handleVersionChange = (version: 'v2' | 'v1') => {
    setApiVersion(version);
    const firstCategory = version === 'v2' ? 'Auth & 2FA' : 'Auth & Session';
    setActiveCategory(firstCategory);
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col justify-between pt-16">
      <Navbar />

      <main className="flex-1 py-16 px-6 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-glow-blue/20 pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-glow-cyan/15 pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10 space-y-8">
          
          {/* Header row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border-subtle/50 pb-6">
            <div className="space-y-1">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to homepage
              </Link>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight flex items-center gap-2.5">
                <BookOpen className="w-8 h-8 text-accent-blue-bright" />
                REST API Reference
              </h1>
              <p className="text-sm text-text-muted">
                Reference guide for integrating and communicating with the LinkedPost REST API endpoints.
              </p>
            </div>
            
            {/* Version Switcher segment control */}
            <div className="flex bg-bg-surface border border-border-subtle p-1 rounded-xl self-start md:self-auto select-none">
              <button
                onClick={() => handleVersionChange('v2')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all flex items-center gap-1.5 ${
                  apiVersion === 'v2'
                    ? 'bg-accent-blue text-white shadow-glow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                v2 API (Latest)
              </button>
              <button
                onClick={() => handleVersionChange('v1')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all flex items-center gap-1.5 ${
                  apiVersion === 'v1'
                    ? 'bg-bg-elevated border border-border-subtle text-text-primary shadow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                v1 API (Legacy)
              </button>
            </div>
          </div>

          {/* Main Layout Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Sidebar Navigation */}
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider px-3 mb-2">
                API Modules ({apiVersion.toUpperCase()})
              </p>
              {Object.keys(currentEndpoints).map((category) => {
                const getIcon = () => {
                  switch (category) {
                    case 'Auth & 2FA': return <Shield className="w-4 h-4" />;
                    case 'Auth & Session': return <Lock className="w-4 h-4" />;
                    case 'User Settings': return <Settings className="w-4 h-4" />;
                    case 'User & Topics': return <FileText className="w-4 h-4" />;
                    case 'Keys Manager': return <Key className="w-4 h-4" />;
                    case 'Posts Engine': return <Sparkles className="w-4 h-4" />;
                    case 'Automation': return <Cpu className="w-4 h-4" />;
                    default: return <Settings className="w-4 h-4" />;
                  }
                };

                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-all ${
                      activeCategory === category
                        ? 'bg-accent-blue/15 border border-accent-blue/20 text-accent-blue-bright'
                        : 'bg-transparent border border-transparent text-text-muted hover:text-text-secondary hover:bg-bg-surface'
                    }`}
                  >
                    {getIcon()}
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>

            {/* Documentation Details */}
            <div className="md:col-span-3 space-y-8">
              {(currentEndpoints[activeCategory] || []).map((ep, idx) => {
                const getMethodBadge = (method: string) => {
                  switch (method) {
                    case 'GET': return 'bg-accent-blue/10 border-accent-blue/20 text-accent-blue-bright';
                    case 'POST': return 'bg-accent-emerald/10 border-accent-emerald/20 text-accent-emerald';
                    case 'PATCH': return 'bg-accent-amber/10 border-accent-amber/20 text-accent-amber';
                    case 'DELETE': return 'bg-accent-red/10 border-accent-red/20 text-accent-red';
                    default: return 'bg-bg-elevated text-text-muted border-border-subtle';
                  }
                };

                return (
                  <div
                    key={idx}
                    className="bg-bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 space-y-6 hover:border-border-default transition-colors"
                  >
                    {/* Badge + Path */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle/40 pb-4">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-extrabold border px-2 py-0.5 rounded uppercase tracking-wider ${getMethodBadge(ep.method)}`}>
                          {ep.method}
                        </span>
                        <code className="text-xs sm:text-sm text-text-primary font-mono select-all font-semibold">
                          {ep.path}
                        </code>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-text-muted select-none">
                        <span>Auth:</span>
                        <span className="font-semibold text-text-secondary">{ep.auth}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                      {ep.desc}
                    </p>

                    {/* Request Body (If present) */}
                    {ep.requestBody && (
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                          Request Payload JSON
                        </label>
                        <pre className="bg-bg-elevated border border-border-subtle rounded-2xl p-4 text-xs font-mono text-text-secondary overflow-x-auto select-all leading-normal">
                          {ep.requestBody}
                        </pre>
                      </div>
                    )}

                    {/* Response Preview */}
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                        Response JSON (Success)
                      </label>
                      <pre className="bg-bg-elevated border border-border-subtle rounded-2xl p-4 text-xs font-mono text-text-secondary overflow-x-auto select-all leading-normal">
                        {ep.responseBody}
                      </pre>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

        </div>
      </main>

      <HomeFooter />
    </div>
  );
}
