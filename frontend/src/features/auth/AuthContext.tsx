import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { tokenStore } from '@/lib/api';
import { authApi } from '@/lib/services';
import type { AuthUser } from '@/types';

interface AuthContextValue {
   user: AuthUser | null;
   isLoading: boolean;
   isAuthenticated: boolean;
   isAdmin: boolean;               // ← CHANGE 1: add this line
   login: (username: string, password: string) => Promise<void>;
   logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
   const [user, setUser] = useState<AuthUser | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      const token = tokenStore.get();
      if (!token) {
         setIsLoading(false);
         return;
      }
      authApi
         .me()
         .then(setUser)
         .catch(() => tokenStore.clear())
         .finally(() => setIsLoading(false));
   }, []);

   const login = useCallback(async (username: string, password: string) => {
      const { token, user: authUser } = await authApi.login(username, password);
      tokenStore.set(token);
      setUser(authUser);
   }, []);

   const logout = useCallback(() => {
      authApi.logout().catch(() => undefined);
      tokenStore.clear();
      setUser(null);
   }, []);

   return (
      <AuthContext.Provider
         value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            isAdmin: user?.role === 'admin',   // ← CHANGE 2: add this line
            login,
            logout,
         }}
      >
         {children}
      </AuthContext.Provider>
   );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
   const ctx = useContext(AuthContext);
   if (!ctx) throw new Error('useAuth must be used within AuthProvider');
   return ctx;
}