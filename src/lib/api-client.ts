type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ApiOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function api<T>(url: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = options;

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new ApiError(error.message || 'Request failed', response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}

// Typed API methods
export const apiClient = {
  get: <T>(url: string) => api<T>(url),
  post: <T>(url: string, body: unknown) => api<T>(url, { method: 'POST', body }),
  put: <T>(url: string, body: unknown) => api<T>(url, { method: 'PUT', body }),
  patch: <T>(url: string, body: unknown) => api<T>(url, { method: 'PATCH', body }),
  delete: <T>(url: string) => api<T>(url, { method: 'DELETE' }),
};

export { ApiError };
export default apiClient;
