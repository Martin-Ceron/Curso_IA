import { devAuthHeaders } from '@/lib/auth/devAuth'

export async function apiFetch<T>(
  url: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options
  const response = await fetch(url, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...devAuthHeaders(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  if (!response.ok) {
    const err = new Error(`API error ${response.status}: ${response.statusText}`) as Error & {
      status: number
    }
    err.status = response.status
    throw err
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
