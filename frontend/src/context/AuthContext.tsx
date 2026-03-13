import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { scalekitAuth, type ScalekitUser } from '../services/scalekitAuth';

interface AuthContextValue {
  user: ScalekitUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  redirectToLogin: () => void;
  redirectToRegister: () => void;  
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ScalekitUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    scalekitAuth.getSession()
      .then(setUser)
      .catch(() => setUser(null))  
      .finally(() => setIsLoading(false));
  }, []);

  const redirectToLogin = () => scalekitAuth.redirectToLogin();
  const redirectToRegister = () => scalekitAuth.redirectToRegister(); 

  const logout = async () => {
    setUser(null);
    await scalekitAuth.logout();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      redirectToLogin,
      redirectToRegister,  
      logout,
    }}>
      
      {isLoading ? null : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}