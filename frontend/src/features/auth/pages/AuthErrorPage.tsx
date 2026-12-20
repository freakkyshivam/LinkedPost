import { useNavigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../components/ui/Button';

export function AuthErrorPage() {
  const { redirectToGoogle } = useAuth();
  const navigate = useNavigate();

  const params = new URLSearchParams(window.location.search);
  const errorMessage = params.get('error_description') ?? params.get('error');

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-6">
      <div className="flex flex-col items-center text-center max-w-sm">
        <div className="w-14 h-14 rounded-2xl bg-accent-red/10 border border-accent-red/20 flex items-center justify-center mb-5">
          <AlertTriangle className="w-6 h-6 text-accent-red" />
        </div>
        <h1 className="font-display text-xl font-bold text-text-primary mb-2">
          Authentication Failed
        </h1>
        <p className="text-sm text-text-muted mb-8 leading-relaxed">
          {errorMessage ?? 'Something went wrong during sign-in. This is usually temporary — please try again.'}
        </p>
        <div className="flex flex-col gap-2 w-full">
          <Button onClick={redirectToGoogle} size="lg" className="w-full">
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="w-full text-text-muted"
          >
            Go Home
          </Button>
        </div>
      </div>
    </div>
  );
}