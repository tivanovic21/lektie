import type { LoginCredentials, User } from "./types";

async function readUser(response: Response): Promise<User> {
  const result = await response.json();
  if (!result.data || typeof result.data.username !== "string") {
    throw new Error("Poslužitelj je vratio neispravan odgovor.");
  }
  return result.data;
}

export async function getCurrentUser(
  signal: AbortSignal,
): Promise<User | null> {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
    signal,
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Provjera prijave nije dostupna.");
  return readUser(response);
}

export async function login(credentials: LoginCredentials): Promise<User> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? "Korisničko ime ili lozinka nisu ispravni."
        : "Prijava trenutačno nije dostupna. Pokušajte ponovno.",
    );
  }
  return readUser(response);
}

export async function logout(): Promise<void> {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok) throw new Error("Odjava nije uspjela. Pokušajte ponovno.");
}
