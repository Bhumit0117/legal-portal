export type PortalApiErrorCode =
  | "configuration"
  | "network"
  | "http"
  | "invalid-json"
  | "invalid-response"
  | "empty-response";

export type PortalApiResponseValidator<T> = (
  value: unknown,
) => value is T;

export class PortalApiError extends Error {
  readonly code: PortalApiErrorCode;
  readonly status: number | undefined;
  readonly originalError: unknown;

  constructor(
    message: string,
    code: PortalApiErrorCode,
    status?: number,
    originalError?: unknown,
  ) {
    super(message);
    this.name = "PortalApiError";
    this.code = code;
    this.status = status;
    this.originalError = originalError;
  }
}

export type PortalApiClientOptions = {
  baseUrl?: string;
  fetcher?: typeof fetch;
};

function createRequestUrl(baseUrl: string | undefined, path: string) {
  if (!baseUrl?.trim()) {
    throw new PortalApiError(
      "The portal API base URL is not configured.",
      "configuration",
    );
  }

  if (
    !path.trim() ||
    path.startsWith("//") ||
    /^[a-z][a-z\d+.-]*:/i.test(path)
  ) {
    throw new PortalApiError(
      "API requests must use a relative endpoint path.",
      "configuration",
    );
  }

  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch (error) {
    throw new PortalApiError(
      "The portal API base URL is invalid.",
      "configuration",
      undefined,
      error,
    );
  }

  if (
    !["http:", "https:"].includes(base.protocol) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new PortalApiError(
      "The portal API base URL must be an HTTP(S) URL without credentials or query parameters.",
      "configuration",
    );
  }

  const basePath = `${base.pathname.replace(/\/+$/, "")}/`;
  const normalizedBase = new URL(basePath, base.origin);

  let requestUrl: URL;
  try {
    requestUrl = new URL(path.replace(/^\/+/, ""), normalizedBase);
  } catch (error) {
    throw new PortalApiError(
      "The API endpoint path is invalid.",
      "configuration",
      undefined,
      error,
    );
  }

  if (
    requestUrl.origin !== normalizedBase.origin ||
    !requestUrl.pathname.startsWith(normalizedBase.pathname)
  ) {
    throw new PortalApiError(
      "The API endpoint must remain within the configured base path.",
      "configuration",
    );
  }

  return requestUrl;
}

export function createPortalApiClient(options: PortalApiClientOptions = {}) {
  const baseUrl =
    options.baseUrl ?? process.env.NEXT_PUBLIC_PORTAL_API_BASE_URL;
  const fetcher = options.fetcher ?? globalThis.fetch.bind(globalThis);

  async function send(path: string, init: RequestInit = {}) {
    const url = createRequestUrl(baseUrl, path);
    const headers = new Headers(init.headers);
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    let response: Response;
    try {
      response = await fetcher(url, { ...init, headers });
    } catch (error) {
      throw new PortalApiError(
        "The portal API request could not reach the server.",
        "network",
        undefined,
        error,
      );
    }

    if (!response.ok) {
      throw new PortalApiError(
        `The portal API request failed with status ${response.status}.`,
        "http",
        response.status,
      );
    }

    return response;
  }

  async function requestJson<T>(
    path: string,
    isValid: PortalApiResponseValidator<T>,
    init?: RequestInit,
  ): Promise<T> {
    const response = await send(path, init);

    if (response.status === 204) {
      throw new PortalApiError(
        "The portal API returned no JSON response body.",
        "empty-response",
        response.status,
      );
    }

    let body: string;
    try {
      body = await response.text();
    } catch (error) {
      throw new PortalApiError(
        "The portal API response could not be read.",
        "network",
        response.status,
        error,
      );
    }

    if (!body.trim()) {
      throw new PortalApiError(
        "The portal API returned an empty response body.",
        "empty-response",
        response.status,
      );
    }

    let value: unknown;
    try {
      value = JSON.parse(body);
    } catch (error) {
      throw new PortalApiError(
        "The portal API response was not valid JSON.",
        "invalid-json",
        response.status,
        error,
      );
    }

    if (!isValid(value)) {
      throw new PortalApiError(
        "The portal API response did not match the expected format.",
        "invalid-response",
        response.status,
      );
    }

    return value;
  }

  async function requestVoid(path: string, init?: RequestInit): Promise<void> {
    await send(path, init);
  }

  return { requestJson, requestVoid };
}

export const portalApiClient = createPortalApiClient();
