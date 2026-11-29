import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

type SessionModule = typeof import("./session");
type ClientModule = typeof import("../api/client");

const ADMIN = { id: "a1", name: "Portal Admin", email: "admin@example.com" };
const tokenBody = (token: string) => ({
  success: true,
  message: "ok",
  data: { access_token: token, token_type: "Bearer", expires_in: 900, admin: ADMIN },
});
const errorBody = (code: string, message: string) => ({
  success: false,
  message,
  error: { code, details: [] },
});
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

let fetchMock: ReturnType<typeof vi.fn>;
let session: SessionModule;
let client: ClientModule;

// Session state lives in module scope, so every test loads fresh modules.
beforeEach(async () => {
  vi.resetModules();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  session = await import("./session");
  client = await import("../api/client");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const calls = (path: string) => fetchMock.mock.calls.filter(([url]) => String(url).includes(path));

describe("refreshSession", () => {
  test("concurrent calls share one request (single-use refresh token is sent once)", async () => {
    fetchMock.mockResolvedValue(json(200, tokenBody("t1")));

    const results = await Promise.all([
      session.refreshSession(),
      session.refreshSession(),
      session.refreshSession(),
    ]);

    expect(results).toEqual([ADMIN, ADMIN, ADMIN]);
    expect(calls("/auth/refresh")).toHaveLength(1);
    const [, init] = calls("/auth/refresh")[0]!;
    expect(init).toMatchObject({
      method: "POST",
      credentials: "include",
      headers: { "X-CSRF-Protection": "1" },
    });
  });

  test("runs inside the cross-tab Web Lock when the browser supports it", async () => {
    const request = vi.fn((_name: string, task: () => Promise<unknown>) => task());
    vi.stubGlobal("navigator", { locks: { request } });
    vi.resetModules();
    session = await import("./session");
    fetchMock.mockResolvedValue(json(200, tokenBody("t1")));

    await session.refreshSession();
    expect(request).toHaveBeenCalledWith("doctor-tracker-refresh", expect.any(Function));
  });

  test("a 401 means no session: listeners get null, reason null on first load", async () => {
    const listener = vi.fn();
    session.subscribe(listener);
    fetchMock.mockResolvedValue(json(401, errorBody("UNAUTHORIZED", "Session expired")));

    await expect(session.refreshSession()).resolves.toBeNull();
    expect(listener).toHaveBeenLastCalledWith(null, null);
  });

  test("a 401 after being signed in reports the session as expired", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("t1")));
    await session.login("admin@example.com", "pw");
    const listener = vi.fn();
    session.subscribe(listener);

    fetchMock.mockResolvedValueOnce(json(401, errorBody("UNAUTHORIZED", "Session expired")));
    await session.refreshSession();
    expect(listener).toHaveBeenLastCalledWith(null, "expired");
  });

  test("network failure rejects with NETWORK_ERROR and keeps the session", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("t1")));
    await session.login("admin@example.com", "pw");

    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(session.refreshSession()).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    expect(session.getAdmin()).toEqual(ADMIN);
  });
});

describe("login and logout", () => {
  test("login keeps the token in memory only", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    fetchMock.mockResolvedValue(json(200, tokenBody("secret-token")));

    await session.login("admin@example.com", "pw");

    expect(session.getValidAccessToken()).toBe("secret-token");
    expect(setItem).not.toHaveBeenCalled();
    expect(document.cookie).not.toContain("secret-token");
  });

  test("login failure rejects with the server's code and leaves no session", async () => {
    fetchMock.mockResolvedValue(json(401, errorBody("UNAUTHORIZED", "Invalid email or password")));
    await expect(session.login("a@b.co", "bad")).rejects.toMatchObject({
      status: 401,
      code: "UNAUTHORIZED",
    });
    expect(session.getValidAccessToken()).toBeNull();
  });

  test("logout clears the session even when the request fails", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("t1")));
    await session.login("admin@example.com", "pw");
    const listener = vi.fn();
    session.subscribe(listener);

    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await expect(session.logout()).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    expect(session.getValidAccessToken()).toBeNull();
    expect(listener).toHaveBeenLastCalledWith(null, "signed_out");
  });
});

describe("apiRequest", () => {
  test("sends the Bearer token and returns data with meta", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("t1")));
    await session.login("admin@example.com", "pw");
    fetchMock.mockResolvedValueOnce(
      json(200, {
        success: true,
        message: "ok",
        data: [1],
        meta: { page: 1, limit: 10, total: 1, total_pages: 1 },
      }),
    );

    const result = await client.apiRequest<number[]>("/doctors", {
      query: { page: 1, search: "", hospital: undefined },
    });

    expect(result).toEqual({ data: [1], meta: { page: 1, limit: 10, total: 1, total_pages: 1 } });
    const [url, init] = calls("/doctors")[0]!;
    expect(url).toBe("http://api.test/api/v1/doctors?page=1");
    expect(init.headers.Authorization).toBe("Bearer t1");
  });

  test("restores the session first when there is no token (page reload)", async () => {
    fetchMock
      .mockResolvedValueOnce(json(200, tokenBody("restored")))
      .mockResolvedValueOnce(json(200, { success: true, message: "ok", data: null }));

    await client.apiRequest("/dashboard/summary");
    expect(calls("/auth/refresh")).toHaveLength(1);
    expect(calls("/dashboard/summary")[0]![1].headers.Authorization).toBe("Bearer restored");
  });

  test("after a 401 it refreshes once and retries with the new token", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("old")));
    await session.login("admin@example.com", "pw");
    fetchMock
      .mockResolvedValueOnce(json(401, errorBody("UNAUTHORIZED", "Access token expired")))
      .mockResolvedValueOnce(json(200, tokenBody("new")))
      .mockResolvedValueOnce(json(200, { success: true, message: "ok", data: "ok" }));

    await expect(client.apiRequest("/patients")).resolves.toEqual({ data: "ok", meta: undefined });
    const patientCalls = calls("/patients");
    expect(patientCalls.map(([, init]) => init.headers.Authorization)).toEqual([
      "Bearer old",
      "Bearer new",
    ]);
  });

  test("ends the session when the refresh cannot recover", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("old")));
    await session.login("admin@example.com", "pw");
    const listener = vi.fn();
    session.subscribe(listener);
    fetchMock
      .mockResolvedValueOnce(json(401, errorBody("UNAUTHORIZED", "Access token expired")))
      .mockResolvedValueOnce(json(401, errorBody("UNAUTHORIZED", "Session expired")));

    await expect(client.apiRequest("/patients")).rejects.toMatchObject({ status: 401 });
    expect(listener).toHaveBeenLastCalledWith(null, "expired");
  });

  test("maps API validation errors with field details", async () => {
    fetchMock.mockResolvedValueOnce(json(200, tokenBody("t1")));
    await session.login("admin@example.com", "pw");
    fetchMock.mockResolvedValueOnce(
      json(400, {
        success: false,
        message: "Validation failed",
        error: {
          code: "VALIDATION_ERROR",
          details: [{ path: "body.email", message: "Invalid email" }],
        },
      }),
    );

    await expect(client.apiRequest("/doctors", { method: "POST", body: {} })).rejects.toMatchObject(
      {
        status: 400,
        code: "VALIDATION_ERROR",
        details: [{ path: "body.email", message: "Invalid email" }],
      },
    );
  });
});
