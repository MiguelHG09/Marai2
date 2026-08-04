import { supabase } from '../supabase';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export function getBackendUrl(port: number = 8000) {
  const debuggerHost = Constants.expoConfig?.hostUri;
  if (debuggerHost) {
    const ip = debuggerHost.split(':')[0];
    // Si estamos en un túnel de Expo, forzamos la IP local para no romper el backend
    if (ip.includes('ngrok') || ip.includes('exp.direct')) {
      return `http://10.202.31.77:${port}`;
    }
    return `http://${ip}:${port}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${port}`;
  }

  return `http://localhost:${port}`;
}


const API_URL = getBackendUrl(8001);

async function getAccessToken(): Promise<string> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new Error(`No se pudo obtener la sesión: ${error.message}`);
  }

  if (!session?.access_token) {
    throw new Error('Debes iniciar sesión para continuar.');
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
};
