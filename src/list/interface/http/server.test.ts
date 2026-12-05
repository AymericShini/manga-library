import { writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, test } from "vitest";
import { useTempDir } from "../../../testing/temp-dir.ts";
import { buildServer, listRoutes, type RequestLog } from "./server.ts";

const publicOrigin = "https://list.example.com";
const webRoot = useTempDir();
writeFileSync(path.join(webRoot.path, "index.html"), '<div id="root">THE-PAGE</div>');
afterAll(() => webRoot.cleanup());

function server(overrides: Partial<Parameters<typeof buildServer>[0]> = {}) {
  const logs: RequestLog[] = [];
  const signUps: unknown[] = [];
  const app = buildServer({
    publicList: () => ({ manga: [] }),
    askToJoin: (input) => {
      signUps.push(input);
      return input.email === "bad" ? { kind: "invalid", fields: ["email"] } : { kind: "received" };
    },
    publicOrigin,
    health: () => true,
    webRoot: null,
    log: (entry) => logs.push(entry),
    ...overrides,
  });
  return { app, logs, signUps };
}

describe("pages", () => {
  test.each(["/login", "/sign-up", "/sign-in"])(
    "anyone can open %s, and search engines are asked not to index it",
    async (url) => {
      const res = await server({ webRoot: webRoot.path }).app.inject({ url });
      expect(res.statusCode).toBe(200);
      expect(res.headers["content-type"]).toContain("text/html");
      expect(res.body).toContain("THE-PAGE");
      expect(res.headers["x-robots-tag"]).toBe("noindex");
      expect(res.headers["cache-control"]).toBe("no-store");
    },
  );
});

describe("sign-up requests", () => {
  const send = (headers: Record<string, string | string[]>, payload: string) =>
    server().app.inject({ method: "POST", url: "/api/sign-up", headers, payload });
  const fromApp = { origin: publicOrigin, "content-type": "application/json" };
  const valid = JSON.stringify({ email: "ana@example.com", displayName: "Ana", note: "Hi" });

  test("a request from the app is received and never cached", async () => {
    const { app, signUps } = server();
    const res = await app.inject({ method: "POST", url: "/api/sign-up", headers: fromApp, payload: valid });
    expect(res.statusCode).toBe(202);
    expect(res.json()).toEqual({ status: "received" });
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(signUps).toEqual([{ email: "ana@example.com", displayName: "Ana", note: "Hi" }]);
  });

  test("an invalid request names its fields", async () => {
    const res = await send(fromApp, JSON.stringify({ email: "bad", displayName: "Ana" }));
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ errors: ["email"] });
  });

  test.each([
    ["a body that is not an object", "[1,2]"],
    ["a body that is null", "null"],
  ])("%s is passed on with no values", async (_name, payload) => {
    const { app, signUps } = server();
    const res = await app.inject({ method: "POST", url: "/api/sign-up", headers: fromApp, payload });
    expect(res.statusCode).toBe(202);
    expect(signUps).toEqual([{ email: undefined, displayName: undefined, note: undefined }]);
  });

  test.each<[string, Record<string, string | string[]>]>([
    ["no Origin", { "content-type": "application/json" }],
    ["another origin", { "content-type": "application/json", origin: "https://other.example.com" }],
    ["two origins", { "content-type": "application/json", origin: [publicOrigin, publicOrigin] }],
    ["no JSON", { "content-type": "text/plain", origin: publicOrigin }],
    ["a form", { "content-type": "application/x-www-form-urlencoded", origin: publicOrigin }],
  ])("a request with %s is refused before its body is read", async (_name, headers) => {
    const { app, signUps } = server();
    const res = await app.inject({ method: "POST", url: "/api/sign-up", headers, payload: "{broken" });
    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "The request was refused." });
    expect(signUps).toEqual([]);
  });

  test("a body over 4 KB is refused", async () => {
    const res = await send(
      fromApp,
      JSON.stringify({ email: "ana@example.com", displayName: "Ana", note: "a".repeat(4100) }),
    );
    expect(res.statusCode).toBe(413);
  });

  test("broken JSON from the app is not valid", async () => {
    const res = await send(fromApp, "{broken");
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "The request was not valid." });
  });

  test("the sign-up route is in its own group", async () => {
    const { app } = server();
    await app.ready();
    const routes = listRoutes(app).filter((r) => r.url.startsWith("/api/sign-up"));
    expect(routes.length).toBeGreaterThan(0);
    expect(routes.filter((r) => r.group !== "sign-up")).toEqual([]);
  });
});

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
