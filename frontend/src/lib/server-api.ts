import type { ApiResponse } from '@/types';

type FetchApiInit = RequestInit & {
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
};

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
  init?: FetchApiInit,
): Promise<T> {
  const method = init?.method?.toUpperCase() || 'GET';
  const isReadonlyRequest = method === 'GET' || method === 'HEAD';

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: init?.cache ?? (isReadonlyRequest ? undefined : 'no-store'),
    next:
      init?.next ??
      (isReadonlyRequest
        ? {
            revalidate: 60,
          }
        : undefined),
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
