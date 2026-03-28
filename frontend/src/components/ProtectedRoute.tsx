import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './ui/Spinner';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  // Still checking session — show spinner
  if (isLoading) return <PageLoader />;

  // Session check done, user not authenticated — redirect to login
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
}