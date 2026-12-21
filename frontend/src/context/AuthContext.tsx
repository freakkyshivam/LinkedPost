import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authService, type AuthUser } from '../features/auth/services/auth.service';
import { PageLoader } from '../components/ui/Spinner';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  redirectToGoogle: () => void;
  redirectToLinkedIn: () => void;
  redirectToLinkedInConnect: () => void;
  logout: () => Promise<void>;
  updateSessionUser: (data: Partial<AuthUser>) => void;
   refreshSession : ()=>Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    const expired = () => setUser(null);
    window.addEventListener("session-expired", expired);
    authService.getSession()
      .then(current => { if (mounted) setUser(current); })
      .catch(() => { if (mounted) setUnavailable(true); })
      .finally(() => { if (mounted) setIsLoading(false); });
    return () => {
      mounted = false;
      window.removeEventListener("session-expired", expired);
    };
  }, []);

  const redirectToGoogle = () => authService.redirectToGoogle();
  const redirectToLinkedIn = () => authService.redirectToLinkedIn();
  const redirectToLinkedInConnect = () => authService.redirectToLinkedInConnect();

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const updateSessionUser = (data: Partial<AuthUser>) => {
    if (user) {
      setUser({ ...user, ...data });
    }
  };

  const refreshSession = async () => {
   const user = await authService.getSession();
   setUser(user);
};

  if (unavailable) return (
    <div role="alert" className="p-8 text-center">
      Could not check your session. <button onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      redirectToGoogle,
      redirectToLinkedIn,
      redirectToLinkedInConnect,
      logout,
      updateSessionUser,
      refreshSession
    }}>
      {isLoading ? <PageLoader /> : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}