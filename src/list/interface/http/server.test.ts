import { describe, expect, test } from "vitest";
import { buildServer, listRoutes, type RequestLog } from "./server.ts";

function server(overrides: Partial<Parameters<typeof buildServer>[0]> = {}) {
  const logs: RequestLog[] = [];
  const app = buildServer({
    publicList: () => ({ manga: [] }),
    health: () => true,
    webRoot: null,
    log: (entry) => logs.push(entry),
    ...overrides,
  });
  return { app, logs };
}

describe("public list", () => {
  test("returns no manga, is never cached and sends a content security policy", async () => {
    const { app } = server();
    const res = await app.inject({ url: "/api/public/list" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ manga: [] });
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.headers["content-security-policy"]).toContain("default-src 'self'");
  });

  test("a failure gives a general error with no internal details", async () => {
    const { app } = server({
      publicList: () => {
        throw new Error("SQLITE_BUSY at /secret/path");
      },
    });
    const res = await app.inject({ url: "/api/public/list" });
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toContain("secret");
    expect(res.headers["cache-control"]).toBe("no-store");
  });
});

describe("health", () => {
  test("reports ok while the database works", async () => {
    const res = await server().app.inject({ url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "ok" });
  });

  test("reports unavailable when the database does not work", async () => {
    const res = await server({ health: () => false }).app.inject({ url: "/health" });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toEqual({ status: "unavailable" });
  });
});

test("any other address is not found", async () => {
  const res = await server().app.inject({ url: "/nothing-here" });
  expect(res.statusCode).toBe(404);
  expect(res.json()).toEqual({ error: "Not found." });
});

describe("owner addresses", () => {
  test.each(["/manage", "/manage/anything", "/api/manage/anything"])(
    "%s is refused before any handler runs",
    async (url) => {
      const res = await server().app.inject({ url });
      expect(res.statusCode).toBe(403);
    },
  );

  test("a change request is refused before its body is read", async () => {
    const res = await server().app.inject({
      method: "POST",
      url: "/api/manage/anything",
      headers: { "content-type": "application/json" },
      payload: "{broken",
    });
    expect(res.statusCode).toBe(403);
  });

  test("every route under an owner address belongs to the owner group", async () => {
    const { app } = server();
    await app.ready();
    const ownerPaths = listRoutes(app).filter((r) => r.url.startsWith("/manage") || r.url.startsWith("/api/manage"));
    expect(ownerPaths.length).toBeGreaterThan(0);
    expect(ownerPaths.some((r) => r.method === "HEAD")).toBe(true);
    expect(ownerPaths.filter((r) => r.group !== "owner")).toEqual([]);
  });
});

test("the request log holds only method, route, status and time", async () => {
  const { app, logs } = server();
  await app.inject({
    url: "/api/public/list?name=secret",
    headers: { "cf-access-jwt-assertion": "token-value", cookie: "a=b" },
  });
  expect(logs).toHaveLength(1);
  const entry = logs[0];
  expect(Object.keys(entry ?? {}).sort()).toEqual(["method", "milliseconds", "route", "status"]);
  expect(JSON.stringify(entry)).not.toMatch(/secret|token-value|a=b/);
  expect(entry?.route).toBe("/api/public/list");
});
