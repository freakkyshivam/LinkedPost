import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLoader } from '../components/ui/Spinner';
import { useToast } from '../context/ToastContext';

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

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
    const code = params.get('code');

     
    if (error) {
      toast(errorDescription ?? 'Authentication failed.', 'error');
      navigate('/auth/error', { replace: true });
      return;
    }
 
    if (!code) {
      toast('Invalid callback. No authorization code received.', 'error');
      navigate('/auth/error', { replace: true });
      return;
    }

 
    window.location.href = `${BACKEND_URL}/auth/callback${window.location.search}`;

  }, [navigate, toast]);

  return <PageLoader />;
}
 