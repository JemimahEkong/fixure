"use client";

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  authService,
  isMockAuth,
  setUnauthorizedHandler,
} from "@/features/authentication/services/auth-service";
import { deriveSessionState } from "@/lib/auth/session";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, status: "loading" });
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    const removeUnauthorizedHandler = setUnauthorizedHandler(() => {
      if (mountedRef.current) setState({ user: null, status: "unauthenticated" });
    });

    authService
      .getCurrentUser()
      .then((user) => {
        if (!mountedRef.current) return;
        setState(
          user
            ? { user, status: "authenticated" }
            : { user: null, status: "unauthenticated" },
        );
      })
      .catch(() => {
        // A failed restore should never block public pages. Protected API
        // responses are still enforced by the backend.
        if (mountedRef.current) setState({ user: null, status: "unauthenticated" });
      });

    return () => {
      mountedRef.current = false;
      removeUnauthorizedHandler();
    };
  }, []);

  const applyUser = useCallback((user) => {
    setState(
      user
        ? { user, status: "authenticated" }
        : { user: null, status: "unauthenticated" },
    );
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    if (result?.user) setState({ user: result.user, status: "authenticated" });
    return result;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setState({ user: null, status: "unauthenticated" });
    }
  }, []);

  const registerCustomer = useCallback(
    (payload) => authService.registerCustomer(payload),
    [],
  );

  const registerArtisan = useCallback(
    (payload) => authService.registerArtisan(payload),
    [],
  );

  const refreshSession = useCallback(async () => {
    try {
      const user = await authService.refreshSession();
      applyUser(user);
      return user;
    } catch {
      applyUser(null);
      return null;
    }
  }, [applyUser]);

  const value = useMemo(() => {
    const session = deriveSessionState(state.user);
    return {
      user: state.user,
      status: state.status,
      isLoading: state.status === "loading",
      ...session,
      isMockMode: isMockAuth,
      login,
      logout,
      registerCustomer,
      registerArtisan,
      refreshSession,
    };
  }, [login, logout, refreshSession, registerArtisan, registerCustomer, state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
