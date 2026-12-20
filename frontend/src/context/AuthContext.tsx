import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authService, type AuthUser } from '../features/auth/services/auth.service';
import { session } from '@/types';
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

  useEffect(() => {
    authService.getSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const redirectToGoogle = () => authService.redirectToGoogle();
  const redirectToLinkedIn = () => authService.redirectToLinkedIn();
  const redirectToLinkedInConnect = () => authService.redirectToLinkedInConnect();

  const logout = async () => {
    setUser(null);
    await authService.logout();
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