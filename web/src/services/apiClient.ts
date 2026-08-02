import { supabase } from '../supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function getAccessToken(): Promise<string> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new Error(`No se pudo obtener la sesión: ${error.message}`);
  }

  if (!session?.access_token) {
    throw new Error('No existe una sesión activa.');
  }

  return session.access_token;
}

async function readError(response: Response, fallbackMessage: string): Promise<string> {
  try {
    const body = await response.json();

    if (typeof body?.detail === 'string') {
      return body.detail;
    }
  } catch {
    // ignore, se usa el mensaje de respaldo
  }

  return fallbackMessage;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  fallbackErrorMessage?: string;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = await getAccessToken();

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(await readError(response, options.fallbackErrorMessage ?? 'Ocurrió un error inesperado.'));
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(path: string, fallbackErrorMessage?: string): Promise<T> =>
    request<T>(path, { method: 'GET', fallbackErrorMessage }),
  post: <T>(path: string, body?: unknown, fallbackErrorMessage?: string): Promise<T> =>
    request<T>(path, { method: 'POST', body, fallbackErrorMessage }),
  put: <T>(path: string, body?: unknown, fallbackErrorMessage?: string): Promise<T> =>
    request<T>(path, { method: 'PUT', body, fallbackErrorMessage }),
  patch: <T>(path: string, body?: unknown, fallbackErrorMessage?: string): Promise<T> =>
    request<T>(path, { method: 'PATCH', body, fallbackErrorMessage }),
};
