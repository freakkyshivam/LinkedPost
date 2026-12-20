import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { PageLoader } from '../../../components/ui/Spinner';

export function ProtectedRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Still checking session — show spinner
  if (isLoading) return <PageLoader />;

  // Session check done, user not authenticated — redirect to login
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const isOnboardingPage = window.location.pathname === '/onboarding';

  const hasPersona = user && (user.is_user_persona || user.is_user_profile);

  // If user has not completed onboarding and is trying to access dashboard
  if (user && !hasPersona && !isOnboardingPage) {
    return <Navigate to="/onboarding" replace />;
  }

  // If user completed onboarding and is trying to access onboarding page
  if (user && hasPersona && isOnboardingPage) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}