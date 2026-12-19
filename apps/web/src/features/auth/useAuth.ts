import { useEffect, useState } from "react";
import * as authApi from "./api";
import type { User } from "./types";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    authApi
      .getCurrentUser(controller.signal)
      .then(setUser)
      .catch(() => {
        // A missing session or unavailable server leaves sign-in accessible.
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function login(login: string, password: string) {
    setBusy(true);
    setError("");
    try {
      setUser(await authApi.login({ login, password }));
      window.location.replace("/dashboard");
    } catch (error) {
      setError(
        error instanceof TypeError
          ? "Ne možemo se povezati s poslužiteljem. Pokušajte ponovno kasnije."
          : error instanceof Error
            ? error.message
            : "Prijava nije uspjela.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await authApi.logout();
      setUser(null);
      window.location.replace("/");
    } catch {
      setError("Odjava nije uspjela. Pokušajte ponovno.");
    } finally {
      setBusy(false);
    }
  }

  return {
    user,
    loading,
    busy,
    error,
    login,
    logout,
    clearError: () => setError(""),
  };
}
