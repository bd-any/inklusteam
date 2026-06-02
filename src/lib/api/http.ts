import {
  clearSession,
  readRefreshToken,
  readSession,
  writeSession,
  type AuthSession,
} from "@/lib/api/session";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/proxy";
const DEFAULT_RETRY_DELAY_MS = 1_000;
const MAX_RETRY_DELAY_MS = 5_000;
const UPLOAD_TOO_LARGE_MESSAGE =
  "Fayl hajmi server limitidan oshdi. 900 MB gacha bo'lgan faylni yuklang.";

interface RequestOptions extends RequestInit {
  auth?: boolean;
  retryOnAuthError?: boolean;
}

interface UploadOptions {
  auth?: boolean;
  onProgress?: (percent: number) => void;
  retryOnAuthError?: boolean;
}

interface ApiErrorPayload {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

interface ApiRequestErrorOptions {
  path: string;
  payload?: unknown;
  retryAfterMs?: number | null;
  statusCode: number;
}

let refreshPromise: Promise<AuthSession | null> | null = null;

function getBackendOrigin() {
  const explicitOrigin = process.env.NEXT_PUBLIC_BACKEND_ORIGIN?.trim();

  if (explicitOrigin) {
    return explicitOrigin.replace(/\/+$/, "");
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (apiBaseUrl?.startsWith("http")) {
    return apiBaseUrl.replace(/\/api\/?$/, "").replace(/\/+$/, "");
  }

  return "http://localhost:7000";
}

function getDirectApiBaseUrl() {
  const explicitApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL?.trim();

  if (explicitApiUrl) {
    return explicitApiUrl.replace(/\/+$/, "");
  }

  return `${getBackendOrigin()}/api`;
}

export class ApiRequestError extends Error {
  readonly path: string;
  readonly payload?: unknown;
  readonly retryAfterMs: number | null;
  readonly statusCode: number;

  constructor(message: string, options: ApiRequestErrorOptions) {
    super(message);
    this.name = "ApiRequestError";
    this.path = options.path;
    this.payload = options.payload;
    this.retryAfterMs = options.retryAfterMs ?? null;
    this.statusCode = options.statusCode;
  }
}

function normalizeErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const { message, error } = payload as ApiErrorPayload;

  if (Array.isArray(message) && message.length > 0) {
    return message.join(", ");
  }

  if (typeof message === "string" && message.trim()) {
    return /<(?:!doctype|html|body|head|title)\b/i.test(message)
      ? fallback
      : message;
  }

  if (typeof error === "string" && error.trim()) {
    return error;
  }

  return fallback;
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text ? { message: text } : null;
}

function parseRawPayload(contentType: string | null, text: string) {
  if (!text) {
    return null;
  }

  if (contentType?.includes("application/json")) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return { message: text };
    }
  }

  return { message: text };
}

function unwrapApiPayload<T>(payload: T | { data: T }) {
  if (payload && typeof payload === "object" && "data" in payload) {
    return payload.data;
  }

  return payload as T;
}

function sleep(delayMs: number) {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, delayMs);
  });
}

function getRetryAfterMs(response: Response) {
  const retryAfter = response.headers.get("retry-after");

  if (!retryAfter) {
    return null;
  }

  const numericSeconds = Number(retryAfter);
  if (Number.isFinite(numericSeconds) && numericSeconds >= 0) {
    return numericSeconds * 1_000;
  }

  const retryDate = new Date(retryAfter);
  const retryAt = retryDate.getTime();

  if (Number.isNaN(retryAt)) {
    return null;
  }

  return Math.max(retryAt - Date.now(), 0);
}

function getRetryDelayMs(response: Response | null, attempt: number) {
  const retryAfterMs = response ? getRetryAfterMs(response) : null;

  if (retryAfterMs && retryAfterMs > 0) {
    return retryAfterMs;
  }

  return Math.min(DEFAULT_RETRY_DELAY_MS * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

function isRetriableStatus(statusCode: number) {
  return statusCode === 408 || statusCode === 425 || statusCode === 429 || statusCode >= 500;
}

function isIdempotentRequest(method: string) {
  return method === "GET" || method === "HEAD";
}

async function buildRequestError(
  response: Response,
  path: string,
  fallbackMessage: string,
): Promise<ApiRequestError> {
  const payload = await parseResponse(response);
  const resolvedFallback =
    response.status === 413 ? UPLOAD_TOO_LARGE_MESSAGE : fallbackMessage;

  return new ApiRequestError(
    normalizeErrorMessage(payload, resolvedFallback),
    {
      path,
      payload,
      retryAfterMs: getRetryAfterMs(response),
      statusCode: response.status,
    },
  );
}

async function refreshSession(): Promise<AuthSession | null> {
  const refreshToken = readRefreshToken();

  if (!refreshToken) {
    clearSession();
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          clearSession();
          return null;
        }

        throw await buildRequestError(
          response,
          "/auth/refresh",
          `Sessiyani yangilab bo'lmadi (${response.status})`,
        );
      }

      const payload = (await response.json()) as AuthSession;
      writeSession(payload);
      return payload;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function performRequest(path: string, init?: RequestOptions): Promise<Response> {
  const headers = new Headers(init?.headers);
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type") && init?.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (init?.auth !== false) {
    const accessToken = readRefreshToken() ? readSession()?.tokens.accessToken ?? null : null;
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

async function performRequestWithRetry(path: string, init?: RequestOptions): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const maxAttempts = isIdempotentRequest(method) ? 3 : 1;
  let response = await performRequest(path, init);

  for (let attempt = 1; attempt < maxAttempts; attempt += 1) {
    if (!isRetriableStatus(response.status)) {
      return response;
    }

    await sleep(getRetryDelayMs(response, attempt - 1));
    response = await performRequest(path, init);
  }

  return response;
}

export async function apiRequest<T>(path: string, init?: RequestOptions): Promise<T> {
  let response = await performRequestWithRetry(path, init);

  if (
    response.status === 401 &&
    init?.auth !== false &&
    init?.retryOnAuthError !== false &&
    !path.startsWith("/auth/")
  ) {
    const refreshed = await refreshSession();

    if (refreshed?.tokens.accessToken) {
      response = await performRequestWithRetry(path, {
        ...init,
        retryOnAuthError: false,
      });
    }
  }

  if (!response.ok) {
    throw await buildRequestError(
      response,
      path,
      `So'rov bajarilmadi (${response.status})`,
    );
  }

  const payload = (await parseResponse(response)) as T | { data: T };
  return unwrapApiPayload(payload);
}

export async function apiDownload(path: string, fileName?: string) {
  let response = await performRequestWithRetry(path, { method: "GET" });

  if (response.status === 401) {
    const refreshed = await refreshSession();

    if (refreshed?.tokens.accessToken) {
      response = await performRequestWithRetry(path, {
        method: "GET",
        retryOnAuthError: false,
      });
    }
  }

  if (!response.ok) {
    throw await buildRequestError(
      response,
      path,
      `Faylni yuklab bo'lmadi (${response.status})`,
    );
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const contentDisposition = response.headers.get("content-disposition");
  const matchedName = contentDisposition?.match(/filename="?(.*?)"?$/)?.[1];

  link.href = url;
  link.download = fileName ?? matchedName ?? "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

async function performDirectUpload<T>(
  path: string,
  body: FormData,
  options?: UploadOptions,
): Promise<T> {
  const accessToken =
    options?.auth === false
      ? null
      : readRefreshToken()
        ? readSession()?.tokens.accessToken ?? null
        : null;

  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${getDirectApiBaseUrl()}${path}`);
    xhr.responseType = "text";
    xhr.timeout = 10 * 60 * 1000;
    xhr.setRequestHeader("Accept", "application/json");

    if (accessToken) {
      xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    }

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        return;
      }

      options?.onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };

    xhr.onerror = () => {
      reject(
        new ApiRequestError("Yuklash jarayonida tarmoq xatosi yuz berdi.", {
          path,
          statusCode: 0,
        }),
      );
    };

    xhr.ontimeout = () => {
      reject(
        new ApiRequestError("Yuklash vaqti tugadi. Qayta urinib ko'ring.", {
          path,
          statusCode: 408,
        }),
      );
    };

    xhr.onload = () => {
      const payload = parseRawPayload(
        xhr.getResponseHeader("content-type"),
        xhr.responseText ?? "",
      );

      if (xhr.status >= 200 && xhr.status < 300) {
        options?.onProgress?.(100);
        resolve(unwrapApiPayload(payload as T | { data: T }));
        return;
      }

      reject(
        new ApiRequestError(
          normalizeErrorMessage(
            payload,
            xhr.status === 413
              ? UPLOAD_TOO_LARGE_MESSAGE
              : `So'rov bajarilmadi (${xhr.status || 0})`,
          ),
          {
            path,
            payload: payload ?? undefined,
            statusCode: xhr.status || 0,
          },
        ),
      );
    };

    xhr.send(body);
  });
}

export async function apiUpload<T>(
  path: string,
  body: FormData,
  options?: UploadOptions,
): Promise<T> {
  try {
    return await performDirectUpload(path, body, options);
  } catch (error) {
    if (
      error instanceof ApiRequestError &&
      error.statusCode === 401 &&
      options?.auth !== false &&
      options?.retryOnAuthError !== false &&
      !path.startsWith("/auth/")
    ) {
      const refreshed = await refreshSession();

      if (refreshed?.tokens.accessToken) {
        return performDirectUpload(path, body, {
          ...options,
          retryOnAuthError: false,
        });
      }
    }

    throw error;
  }
}

export function resolveFileUrl(url?: string | null) {
  if (!url) {
    return undefined;
  }

  const trimmed = url.trim();
  const backendOrigin = getBackendOrigin();

  if (!trimmed) {
    return undefined;
  }

  if (trimmed.startsWith("/")) {
    return `${backendOrigin}${trimmed}`;
  }

  if (trimmed.startsWith("http")) {
    try {
      const parsed = new URL(trimmed);

      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        return `${backendOrigin}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }

      return trimmed;
    } catch {
      return trimmed;
    }
  }

  return `${backendOrigin}/${trimmed.replace(/^\/+/, "")}`;
}
