const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  token?: string;
}

async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { method = "GET", body, headers = {}, token } = options;

  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.detail || `API Error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

// Categories
export const getCategories = () =>
  apiRequest<{ categories: unknown[] }>("/api/categories");

// Songs
export const createSong = (data: unknown, token: string) =>
  apiRequest("/api/songs", { method: "POST", body: data, token });

// Orders
export const verifyPayment = (
  orderId: string,
  data: unknown,
  token: string
) =>
  apiRequest(`/api/orders/${orderId}/verify-payment`, {
    method: "POST",
    body: data,
    token,
  });

// Lyrics
export const getLyrics = (orderId: string, token: string) =>
  apiRequest(`/api/orders/${orderId}/lyrics`, { token });

export const editLyrics = (
  orderId: string,
  data: unknown,
  token: string
) =>
  apiRequest(`/api/orders/${orderId}/lyrics`, {
    method: "PUT",
    body: data,
    token,
  });

export const regenerateLyrics = (orderId: string, token: string) =>
  apiRequest(`/api/orders/${orderId}/lyrics/regenerate`, {
    method: "POST",
    token,
  });

export const approveLyrics = (orderId: string, token: string) =>
  apiRequest(`/api/orders/${orderId}/lyrics/approve`, {
    method: "POST",
    token,
  });

// Versions
export const getVersions = (orderId: string, token: string) =>
  apiRequest(`/api/orders/${orderId}/versions`, { token });

export const regenerateMusic = (orderId: string, token: string) =>
  apiRequest(`/api/orders/${orderId}/regenerate-music`, {
    method: "POST",
    token,
  });

// Dashboard
export const getDashboard = (token: string) =>
  apiRequest("/api/dashboard", { token });

// Gallery
export const getGallery = () => apiRequest("/api/gallery");

// Visibility
export const toggleVisibility = (
  orderId: string,
  isPublic: boolean,
  token: string
) =>
  apiRequest(`/api/orders/${orderId}/visibility`, {
    method: "PUT",
    body: { is_public: isPublic },
    token,
  });
