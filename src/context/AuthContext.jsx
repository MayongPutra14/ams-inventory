import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as authService from "@/services/authService";
import {
  clearAuthSession,
  getAuthToken,
  getStoredUser,
  getTokenType,
  saveAuthSession,
} from "@/utils/authSession";

const AuthContext = createContext(null);

/** Auth session provider: persists token/user, restores via GET /auth/me. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getAuthToken());
  const [tokenType, setTokenType] = useState(() => getTokenType());
  const [isLoading, setIsLoading] = useState(() => Boolean(getAuthToken()));
  const [authError, setAuthError] = useState(null);

  const applySession = useCallback(({ token: nextToken, tokenType: nextTokenType, user: nextUser }) => {
    saveAuthSession({ token: nextToken, tokenType: nextTokenType, user: nextUser });
    setToken(nextToken ?? null);
    setTokenType(nextTokenType ?? "Bearer");
    setUser(nextUser ?? null);
    setAuthError(null);
  }, []);

  const clearSession = useCallback(() => {
    clearAuthSession();
    setToken(null);
    setTokenType("Bearer");
    setUser(null);
    setAuthError(null);
  }, []);

  const restoreSession = useCallback(async () => {
    const storedToken = getAuthToken();
    if (!storedToken) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const envelope = await authService.getMe();
      const restoredUser = envelope?.data?.user ?? null;
      applySession({ token: storedToken, tokenType: getTokenType(), user: restoredUser ?? getStoredUser() });
    } catch (error) {
      if (error?.httpStatus === 401) {
        // apiClient already cleared storage and redirects to /login.
        setToken(null);
        setUser(null);
      } else {
        // Keep the cached session usable; surface the error for retry UI.
        setAuthError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const signIn = useCallback(
    async (credentials) => {
      const envelope = await authService.login(credentials);
      const data = envelope?.data ?? {};
      applySession({ token: data.token, tokenType: data.tokenType ?? "Bearer", user: data.user ?? null });
      return envelope;
    },
    [applySession],
  );

  const signOut = useCallback(async () => {
    try {
      if (getAuthToken()) await authService.logout();
    } catch {
      // Stateless JWT: always clear the local session, even on 401/network errors.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = {
    user,
    token,
    tokenType,
    isAuthenticated: Boolean(token && user),
    isLoading,
    authError,
    signIn,
    signOut,
    retryRestore: restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus digunakan di dalam AuthProvider");
  return context;
}

export default AuthContext;
