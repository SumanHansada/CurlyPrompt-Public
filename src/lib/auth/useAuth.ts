import { useState, useEffect, useCallback } from "react";
import {
  signIn as googleSignIn,
  signOut as googleSignOut,
  getToken,
  fetchGoogleUser,
  persistUser,
  getPersistedUser,
  type GoogleUser,
} from "./googleAuth";
import { setDriveProvider, setLocalProvider } from "../storage";

interface AuthState {
  user: GoogleUser | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  // Restore auth state on mount
  useEffect(() => {
    (async () => {
      try {
        const persisted = await getPersistedUser();
        if (persisted) {
          const token = await getToken();
          if (token) {
            setDriveProvider(token);
            setState({ user: persisted, loading: false, error: null });
            return;
          }
        }
      } catch {
        // Fall through to not-signed-in state
      }
      setState({ user: null, loading: false, error: null });
    })();
  }, []);

  const signIn = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const token = await googleSignIn();
      const user = await fetchGoogleUser(token);
      await persistUser(user);
      setDriveProvider(token);
      setState({ user, loading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign-in failed";
      setState((prev) => ({ ...prev, loading: false, error: message }));
    }
  }, []);

  const signOut = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      await googleSignOut();
      setLocalProvider();
      setState({ user: null, loading: false, error: null });
    } catch {
      setState((prev) => ({ ...prev, loading: false, error: "Sign-out failed" }));
    }
  }, []);

  return { user: state.user, loading: state.loading, error: state.error, signIn, signOut };
}
