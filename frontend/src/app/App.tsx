import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { HomePage } from '../features/home/pages/HomePage';
import { AuthCallbackPage } from '../features/auth/pages/AuthCallbackPage';
import { AuthErrorPage } from '../features/auth/pages/AuthErrorPage';
import { ActiveSessionPage } from '../features/auth/pages/ActiveSessionPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { TopicsPage } from '../features/topics/pages/TopicsPage';
import { PostsPage } from '../features/posts/pages/PostsPage';
import { SchedulerPage } from '../features/scheduler/pages/SchedulerPage';
import { APIKeysPage } from '../features/settings/pages/APIKeysPage';
import { SettingsPage } from '../features/settings/pages/SettingsPage';
import { ManualPostPage } from '../features/posts/pages/ManualPostPage';
import { Navbar } from '../components/Navbar';
import { SetPasswordPage } from '../features/settings/pages/SetPasswordPage';
import { ReviewPostPage } from '../features/posts/pages/ReviewPostPage';
import { TwoFactorSetupPage } from '../features/settings/pages/TwoFactorSetupPage';
import { TwoFactorVerifyPage } from '../features/auth/pages/TwoFactorVerifyPage';
import { FAQPage } from '../features/home/pages/FAQPage';
import { DeveloperPage } from '../features/home/pages/DeveloperPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { OnboardingPage } from '../features/settings/pages/OnboardingPage';
import { ScheduledQueuePage } from '../features/posts/pages/ScheduledQueuePage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Home / Landing page — visible to everyone */}
            <Route path="/" element={<HomePage />} />

            {/* Auth pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Informational pages */}
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/developer" element={<DeveloperPage />} />
            <Route path="/review/:token" element={<ReviewPostPage />} />

            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            {/* Auth error fallback */}
            <Route path="/auth/error" element={<AuthErrorPage />} />

            {/* Active session conflict */}
            <Route path="/auth/active-session" element={<ActiveSessionPage />} />
            <Route path="/active-session" element={<ActiveSessionPage />} />

            {/* 2FA verification during login — accessible without full auth */}
            <Route path="/auth/2fa/verify" element={<TwoFactorVerifyPage />} />

            {/* Protected app routes — unauthenticated users are redirected to OAuth provider */}
            <Route element={<ProtectedRoute />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
              
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/dashboard/topics" element={<TopicsPage />} />
                <Route path="/dashboard/scheduler" element={<SchedulerPage />} />
                <Route path="/dashboard/posts" element={<PostsPage />} />
                <Route path="/dashboard/queue" element={<ScheduledQueuePage />} />
                <Route path="/dashboard/compose" element={<ManualPostPage />} />
                <Route path="/dashboard/keys" element={<APIKeysPage />} />
                <Route path="/dashboard/settings" element={<SettingsPage />} />
                <Route path="/dashboard/settings/set-password" element={<SetPasswordPage />} />
                <Route path="/dashboard/settings/2fa-setup" element={<TwoFactorSetupPage />} />
              </Route>
            </Route>

            {/* Unknown routes → go to home page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
