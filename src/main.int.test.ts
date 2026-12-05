import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useTempDir } from "./testing/temp-dir.ts";
import { runDatabaseCommand } from "./cli/db.ts";
import { DatabaseMissingError } from "./list/infrastructure/database.ts";
import { createApp } from "./main.ts";

let temp = useTempDir();
temp.cleanup();
let env: Record<string, string> = {};
beforeEach(() => {
  temp = useTempDir();
  env = {
    DATABASE_PATH: path.join(temp.path, "list.sqlite"),
    BACKUP_DIR: path.join(temp.path, "backups"),
    HOST: "127.0.0.1",
    PORT: "3999",
  };
});
afterEach(() => temp.cleanup());

test("the app refuses to start without a database and creates none", async () => {
  await expect(createApp(env)).rejects.toThrow(DatabaseMissingError);
  expect(existsSync(env.DATABASE_PATH ?? "")).toBe(false);
});

test("a started app serves the empty private list from the real database", async () => {
  await runDatabaseCommand("init", env);
  const { app, close } = await createApp(env);
  const res = await app.inject({ url: "/api/public/list" });
  expect(res.json()).toEqual({ manga: [] });
  expect((await app.inject({ url: "/health" })).statusCode).toBe(200);
  await close();
});
