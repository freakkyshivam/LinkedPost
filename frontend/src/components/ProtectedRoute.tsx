import { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './ui/Spinner';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, redirectToLogin } = useAuth();
  const redirected = useRef(false);  

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !redirected.current) {
      redirected.current = true;  
      redirectToLogin();
    }
  }, [isLoading, isAuthenticated, redirectToLogin]);
 
  if (isLoading || !isAuthenticated) return <PageLoader />;

  return <Outlet />;
}