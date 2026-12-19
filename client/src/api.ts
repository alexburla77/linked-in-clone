export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
  token: string | null = null,
  onUnauthorized?: () => void
): Promise<Response> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...authHeaders(token),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 && onUnauthorized) {
    onUnauthorized();
  }

  return res;
}


