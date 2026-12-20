import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLoader } from '../../../components/ui/Spinner';
import { useToast } from '../../../context/ToastContext';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    const errorDescription = params.get('error_description');

    if (error) {
      toast(errorDescription ?? 'Authentication failed.', 'error');
      navigate('/auth/error', { replace: true });
      return;
    }

    // If no error, the backend has already redirected to /dashboard.
    // This page is only reached on error fallback — redirect to home.
    navigate('/', { replace: true });
  }, [navigate, toast]);

  return <PageLoader />;
}