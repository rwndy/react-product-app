import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductListResponse,
  LoginResponse,
  RefreshResponse,
} from "@/types";
import { cookieStorage } from "@/lib/cookies";

const BASE_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  statusCode: number;
  body?: unknown;

  constructor(message: string, statusCode: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.body = body;
  }
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

type SessionExpiredCallback = () => void;
let onSessionExpired: SessionExpiredCallback | null = null;

export function onSessionExpiredCallback(cb: SessionExpiredCallback) {
  onSessionExpired = cb;
}

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = doRefresh();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

async function doRefresh(): Promise<string> {
  const refreshToken = cookieStorage.getRefreshToken();

  if (!refreshToken) {
    throw new AuthError("No refresh token available");
  }

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      refreshToken,
      expiresInMins: 60,
    }),
  });

  if (!res.ok) {
    cookieStorage.clearTokens();
    onSessionExpired?.();
    throw new AuthError("Session expired. Please log in again.");
  }

  const data = (await res.json()) as RefreshResponse;
  cookieStorage.setTokens(data.accessToken, data.refreshToken);

  return data.accessToken;
}

function buildHeaders(options?: RequestInit): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options?.headers as Record<string, string>) ?? {}),
  };

  const accessToken = cookieStorage.getAccessToken();
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  return headers;
}

async function handleUnauthorized<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  try {
    await refreshAccessToken();
    return request<T>(endpoint, options, true);
  } catch {
    throw new AuthError("Session expired. Please log in again.");
  }
}

async function handleErrorResponse(res: Response): Promise<never> {
  const body = await res.json().catch(() => null);
  throw new ApiError(
    (body as { message?: string })?.message ??
      `Request failed with status ${res.status}`,
    res.status,
    body,
  );
}

async function request<T>(
  endpoint: string,
  options?: RequestInit,
  _retry = false,
): Promise<T> {
  const headers = buildHeaders(options);

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && !_retry) {
    return handleUnauthorized<T>(endpoint, options);
  }

  if (!res.ok) {
    return handleErrorResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

interface LoginPayload {
  username: string;
  password: string;
  expiresInMins?: number;
}

export const authApi = {
  login: (data: LoginPayload) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: data.username,
        password: data.password,
        expiresInMins: data.expiresInMins ?? 60,
      }),
    }),
    
  me: () => request<LoginResponse>("/auth/me"),
};

export const productApi = {
  getAll: () => request<ProductListResponse>("/products"),

  getById: (id: number) => request<Product>(`/products/${id}`),

  search: (query: string) =>
    request<ProductListResponse>(`/products/search?q=${encodeURIComponent(query)}`),

  create: (data: CreateProductInput) =>
    request<Product>("/products/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: UpdateProductInput) =>
    request<Product>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<{ isDeleted: boolean }>(`/products/${id}`, { method: "DELETE" }),
};
