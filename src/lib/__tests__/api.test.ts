import { beforeEach, describe, expect, it, vi } from "vitest";

import { api, ApiError, type GetToken } from "../api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const fetchMock = vi.fn<typeof fetch>();
let sentRequests: { url: string; authorization: string | null }[] = [];

async function captureError(request: Promise<unknown>): Promise<ApiError> {
  const error: unknown = await request.catch((reason: unknown) => reason);
  if (!(error instanceof ApiError)) throw new Error("Expected the request to fail with ApiError");
  return error;
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => jsonResponse({ ok: true }));
  sentRequests = [];
  // Copied at call time: a retry reuses the same Headers object.
  vi.stubGlobal("fetch", (url: URL, init: RequestInit) => {
    const authorization = new Headers(init.headers).get("authorization");
    sentRequests.push({ url: String(url), authorization });
    return fetchMock(url, init);
  });
});

describe("authentication", () => {
  it("asks for a token on every request", async () => {
    const getToken = vi.fn<GetToken>(async () => "token");

    await api.get("/a", { getToken });
    await api.get("/b", { getToken });

    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it("never mixes the tokens of concurrent requests", async () => {
    const slowToken: GetToken = () =>
      new Promise((resolve) => setTimeout(() => resolve("alice"), 10));

    await Promise.all([
      api.get("/alice", { getToken: slowToken }),
      api.get("/bob", { getToken: async () => "bob" }),
    ]);

    expect(sentRequests).toEqual(
      expect.arrayContaining([
        { url: "https://api.example.test/alice", authorization: "Bearer alice" },
        { url: "https://api.example.test/bob", authorization: "Bearer bob" },
      ]),
    );
  });

  it("sends no token when the request does not provide one", async () => {
    await api.get("/first", { getToken: async () => "token" });
    await api.get("/second");

    expect(sentRequests[1]?.authorization).toBeNull();
  });

  it("does not ask for a token when skipAuth is set", async () => {
    const getToken = vi.fn<GetToken>(async () => "token");

    await api.get("/public", { getToken, skipAuth: true });

    expect(getToken).not.toHaveBeenCalled();
  });

  it("retries a 401 once with a refreshed token", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ detail: "expired" }, 401));
    const getToken: GetToken = async (options) => (options?.forceRefresh ? "fresh" : "stale");

    await expect(api.get("/me", { getToken })).resolves.toEqual({ ok: true });

    expect(sentRequests.map((request) => request.authorization)).toEqual([
      "Bearer stale",
      "Bearer fresh",
    ]);
  });

  it("gives up after the second 401", async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ detail: "expired" }, 401));

    const error = await captureError(api.get("/me", { getToken: async () => "token" }));

    expect(error.status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("base URL", () => {
  it.each(["", "/api", "api.example.test", "ftp://api.example.test"])(
    "rejects %j",
    async (value) => {
      vi.stubEnv("VITE_API_BASE_URL", value);

      await expect(api.get("/me")).rejects.toThrow("VITE_API_BASE_URL");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("joins the path and skips empty query values", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test/");

    await api.get("incidents", { query: { limit: 20, cursor: null, status: undefined } });

    expect(sentRequests[0]?.url).toBe("https://api.example.test/incidents?limit=20");
  });
});

describe("ApiError", () => {
  it("uses a FastAPI detail string as the message", () => {
    expect(new ApiError(409, { detail: "Already exists" }).message).toBe("Already exists");
  });

  it("joins a 422 detail list and keeps the raw issues", () => {
    const detail = [
      { loc: ["body", "name"], msg: "Value error, name must not be blank", type: "value_error" },
      { loc: ["body", "url"], msg: "Field required", type: "missing" },
    ];

    const error = new ApiError(422, { detail });

    expect(error.message).toBe("name must not be blank. Field required");
    expect(error.details).toEqual(detail);
  });

  it.each([null, "<html>Bad gateway</html>", {}, { detail: [] }, { detail: { a: 1 } }])(
    "falls back to a neutral message for %j",
    (body) => {
      expect(new ApiError(502, body).message).toBe("Request failed with status 502");
    },
  );
});
