/** Resolves the caller's bearer token, or null when nobody is signed in. */
export type GetToken = (options?: { forceRefresh?: boolean }) => Promise<string | null>;

/** A raw fetch body, or a plain object that is sent as JSON. */
export type ApiRequestBody = BodyInit | object | null | undefined;

export type ApiRequestOptions = Omit<RequestInit, "body" | "headers"> & {
  body?: ApiRequestBody;
  headers?: HeadersInit;
  query?: Record<string, string | number | boolean | null | undefined>;
  getToken?: GetToken | undefined;
  skipAuth?: boolean;
};

/** One entry of the `detail` list FastAPI sends with a 422. */
export type ValidationIssue = {
  loc: (string | number)[];
  msg: string;
  type: string;
};

function readDetail(body: unknown): unknown {
  return typeof body === "object" && body !== null && "detail" in body ? body.detail : undefined;
}

function isValidationIssue(value: unknown): value is ValidationIssue {
  return (
    typeof value === "object" && value !== null && "msg" in value && typeof value.msg === "string"
  );
}

function describeFailure(status: number, detail: unknown): string {
  if (typeof detail === "string" && detail) return detail;

  if (Array.isArray(detail)) {
    const messages = detail
      .filter(isValidationIssue)
      .map((issue) => issue.msg.replace(/^Value error, /, ""));
    if (messages.length > 0) return messages.join(". ");
  }

  return `Request failed with status ${status}`;
}

/** A non-2xx answer from the backend. `message` is safe to show to the user. */
export class ApiError extends Error {
  readonly status: number;
  /** FastAPI's raw `detail`: a string, or a ValidationIssue list for a 422. */
  readonly details: unknown;

  constructor(status: number, body: unknown) {
    const detail = readDetail(body);
    super(describeFailure(status, detail));
    this.name = "ApiError";
    this.status = status;
    this.details = detail;
  }
}

export function hasStatus(error: unknown, status: number): boolean {
  return error instanceof ApiError && error.status === status;
}

function getBaseUrl(): string {
  const value = import.meta.env.VITE_API_BASE_URL?.trim() ?? "";

  if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) {
    throw new Error(
      `VITE_API_BASE_URL must be an absolute http(s) URL, for example http://localhost:8000. Got: "${value}"`,
    );
  }

  return value.replace(/\/$/, "");
}

function buildUrl(path: string, query?: ApiRequestOptions["query"]): URL {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(getBaseUrl() + normalizedPath);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined) url.searchParams.set(key, String(value));
  });

  return url;
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) return response.json();
  return response.text();
}

function encodeBody(body: ApiRequestBody, headers: Headers): BodyInit | null {
  if (body === null || body === undefined) return null;

  const isRawBody =
    typeof body !== "object" ||
    body instanceof Blob ||
    body instanceof FormData ||
    body instanceof URLSearchParams;
  if (isRawBody) return body as BodyInit;

  if (!headers.has("content-type")) headers.set("content-type", "application/json");
  return JSON.stringify(body);
}

export async function apiFetch<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const { body, headers, query, getToken, skipAuth, ...requestInit } = options;
  const requestHeaders = new Headers(headers);
  const requestBody = encodeBody(body, requestHeaders);
  const url = buildUrl(path, query);
  const send = async (token: string | null) => {
    if (token) requestHeaders.set("authorization", `Bearer ${token}`);
    return fetch(url, { ...requestInit, body: requestBody, headers: requestHeaders });
  };

  const readToken = skipAuth ? undefined : getToken;
  let response = await send((await readToken?.()) ?? null);

  // The token may have been revoked or expired early: retry once with a new one.
  if (response.status === 401 && readToken) {
    const freshToken = await readToken({ forceRefresh: true });
    if (freshToken) response = await send(freshToken);
  }

  const responseBody = await parseBody(response);

  if (!response.ok) throw new ApiError(response.status, responseBody);

  return responseBody as TResponse;
}

export const api = {
  fetch: apiFetch,
  get: <TResponse>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiFetch<TResponse>(path, { ...options, method: "GET" }),
  post: <TResponse>(
    path: string,
    body?: ApiRequestBody,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiFetch<TResponse>(path, { ...options, body, method: "POST" }),
  put: <TResponse>(
    path: string,
    body?: ApiRequestBody,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiFetch<TResponse>(path, { ...options, body, method: "PUT" }),
  patch: <TResponse>(
    path: string,
    body?: ApiRequestBody,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiFetch<TResponse>(path, { ...options, body, method: "PATCH" }),
  delete: <TResponse>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiFetch<TResponse>(path, { ...options, method: "DELETE" }),
};
