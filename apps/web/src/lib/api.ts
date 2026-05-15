import type { MediaUploadResponse } from '../types';

export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const SERVER_API_URL = process.env.INTERNAL_API_URL || PUBLIC_API_URL;

function getApiBaseUrl() {
  return typeof window === 'undefined' ? SERVER_API_URL : PUBLIC_API_URL;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || 'Помилка API';

    throw new Error(message);
  }

  return data as T;
}

function buildHeaders(options: RequestInit, token?: string | null) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  return {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
}

export async function publicFetch<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers: buildHeaders(options),
    cache: 'no-store',
  });

  return parseResponse<T>(response);
}

export async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('news_mvp_token') : null;

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers: buildHeaders(options, token),
  });

  return parseResponse<T>(response);
}

export function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Не вдалося прочитати файл'));
    reader.readAsDataURL(file);
  });
}

export async function uploadMedia(file: File) {
  const dataUrl = await fileToDataUrl(file);

  return apiFetch<MediaUploadResponse>('/admin/media', {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type,
      dataUrl,
    }),
  });
}
