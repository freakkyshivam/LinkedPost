import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { HomePage } from './pages/HomePage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { AuthErrorPage } from './pages/AuthErrorPage';
import { ActiveSessionPage } from './pages/ActiveSessionPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TopicsPage } from './pages/TopicsPage';
import { PostsPage } from './pages/PostsPage';
import { SchedulerPage } from './pages/SchedulerPage';
import { APIKeysPage } from './pages/APIKeysPage';
import { SettingsPage } from './pages/SettingsPage';
import { ManualPostPage } from './pages/ManualPostPage';
import { Navbar } from './components/Navbar';
import { SetPasswordPage } from './pages/SetPasswordPage';
import { TwoFactorSetupPage } from './pages/TwoFactorSetupPage';
import { TwoFactorVerifyPage } from './pages/TwoFactorVerifyPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Home / Landing page — visible to everyone */}
            <Route path="/" element={<HomePage />} />

            {/* Login page — choose Google or LinkedIn */}
            <Route path="/login" element={<LoginPage />} />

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
             
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/dashboard/topics" element={<TopicsPage />} />
                <Route path="/dashboard/scheduler" element={<SchedulerPage />} />
                <Route path="/dashboard/posts" element={<PostsPage />} />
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
