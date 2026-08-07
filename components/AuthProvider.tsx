"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";

import { auth } from "@/lib/firebase";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  error: null,
});

/**
 * Signs the visitor in anonymously so every Firestore call has a real uid
 * (the security rules require request.auth.uid). Swap this for a real
 * sign-in flow later without changing consumers of `useAuth`.
 *
 * NOTE: the Anonymous provider must be enabled in the Firebase console
 * (Authentication → Sign-in method → Anonymous → Enable).
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setState({ user, loading: false, error: null });
      } else {
        signInAnonymously(auth).catch((err: unknown) => {
          setState({
            user: null,
            loading: false,
            error:
              err instanceof Error ? err.message : "Anonymous sign-in failed",
          });
        });
      }
    });
    return unsub;
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
