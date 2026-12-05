import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useTempDir } from "../testing/temp-dir.ts";
import { openDatabase } from "../list/infrastructure/database.ts";
import { schemaVersion } from "../list/infrastructure/migrate.ts";
import { runDatabaseCommand } from "./db.ts";

let temp = useTempDir();
temp.cleanup();
let env: Record<string, string> = {};
beforeEach(() => {
  temp = useTempDir();
  env = { DATABASE_PATH: path.join(temp.path, "list.sqlite"), BACKUP_DIR: path.join(temp.path, "backups") };
});
afterEach(() => temp.cleanup());

test("init creates a new database with every change applied", async () => {
  await runDatabaseCommand("init", env);
  const db = openDatabase(env.DATABASE_PATH ?? "", { readOnly: true });
  expect(schemaVersion(db)).toBe(1);
  db.close();
});

test("init refuses to replace an existing database", async () => {
  await runDatabaseCommand("init", env);
  await expect(runDatabaseCommand("init", env)).rejects.toThrow(/already exists/);
});

test("migrate refuses a missing database and creates none", async () => {
  await expect(runDatabaseCommand("migrate", env)).rejects.toThrow(/db:init/);
  expect(existsSync(env.DATABASE_PATH ?? "")).toBe(false);
});

test("a failed init leaves no half-made database behind", async () => {
  const { writeFileSync } = await import("node:fs");
  const blocked = path.join(temp.path, "not-a-folder");
  writeFileSync(blocked, "");
  await expect(runDatabaseCommand("init", { ...env, BACKUP_DIR: blocked })).rejects.toThrow();
  expect(existsSync(env.DATABASE_PATH ?? "")).toBe(false);
});
