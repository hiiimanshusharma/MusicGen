/**
 * Google SSO authentication service (FR-010).
 *
 * Handles login flow: Login → Payment → Generation.
 * Stores user_id, google_id, name, email, created_at.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthResponse {
  user: User;
  access_token: string;
}

// Store token in memory (client-side only)
let authToken: string | null = null;
let currentUser: User | null = null;

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return authToken || localStorage.getItem("musicgen_token");
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  if (currentUser) return currentUser;
  const stored = localStorage.getItem("musicgen_user");
  return stored ? JSON.parse(stored) : null;
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_token: idToken }),
  });

  if (!response.ok) {
    throw new Error("Authentication failed");
  }

  const data: AuthResponse = await response.json();

  // Store locally
  authToken = data.access_token;
  currentUser = data.user;
  localStorage.setItem("musicgen_token", data.access_token);
  localStorage.setItem("musicgen_user", JSON.stringify(data.user));

  return data;
}

export function logout(): void {
  authToken = null;
  currentUser = null;
  localStorage.removeItem("musicgen_token");
  localStorage.removeItem("musicgen_user");
}
