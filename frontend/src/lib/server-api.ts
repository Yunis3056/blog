import type { ApiResponse } from '@/types';

const serverApiUrl =
  process.env.API_REWRITE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:3001';

const normalizedApiUrl = serverApiUrl.replace(/\/$/, '');
const API_URL =
  normalizedApiUrl === '/api' || normalizedApiUrl.endsWith('/api')
    ? normalizedApiUrl
    : `${normalizedApiUrl}/api`;

export async function fetchApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: init?.cache ?? 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    throw new Error('请求失败');
  }

  return payload.data;
}
