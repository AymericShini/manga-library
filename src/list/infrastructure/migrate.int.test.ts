import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useTempDir } from "../../testing/temp-dir.ts";
import { createDatabase, openDatabase } from "./database.ts";
import { migrate, schemaVersion, undoLast } from "./migrate.ts";

const realMigrations = fileURLToPath(new URL("./migrations/", import.meta.url));
const fixedNow = () => new Date("2026-12-05T10:00:00Z");
let temp = useTempDir();
temp.cleanup();
let backupDir = "";
let file = "";

beforeEach(() => {
  temp = useTempDir();
  backupDir = path.join(temp.path, "backups");
  file = path.join(temp.path, "list.sqlite");
});
afterEach(() => temp.cleanup());

function tableNames(db: ReturnType<typeof createDatabase>): string[] {
  return db
    .prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name")
    .all()
    .map((row) => String(row.name));
}

test("migrating a new database creates the list table and records version 1", async () => {
  const db = createDatabase(file);
  await migrate(db, { backupDir, now: fixedNow });
  expect(schemaVersion(db)).toBe(1);
  expect(tableNames(db)).toContain("list");
  db.close();
});

test("a backup of the old state is made and checked before a change", async () => {
  const db = createDatabase(file);
  await migrate(db, { backupDir, now: fixedNow });
  db.close();
  const backups = readdirSync(backupDir);
  expect(backups).toEqual(["before-v0001-20261205T100000Z.sqlite"]);
  const backup = openDatabase(path.join(backupDir, backups[0] ?? ""), { readOnly: true });
  expect(tableNames(backup)).not.toContain("list");
  backup.close();
});

test("no backup is made when there is nothing to change", async () => {
  const db = createDatabase(file);
  await migrate(db, { backupDir, now: fixedNow });
  await migrate(db, { backupDir, now: () => new Date("2026-12-06T10:00:00Z") });
  db.close();
  expect(readdirSync(backupDir)).toHaveLength(1);
});

test("a failing change leaves the database unchanged and keeps the backup", async () => {
  const dir = path.join(temp.path, "migrations");
  cpSync(realMigrations, dir, { recursive: true });
  writeFileSync(path.join(dir, "0002-broken.up.sql"), "CREATE TABLE half (id INTEGER);\nCREATE TABLE broken (;\n");
  writeFileSync(path.join(dir, "0002-broken.down.sql"), "DROP TABLE half;\n");
  const db = createDatabase(file);
  await migrate(db, { backupDir, migrationsDir: realMigrations, now: fixedNow });
  await expect(migrate(db, { backupDir, migrationsDir: dir, now: fixedNow })).rejects.toThrow(/0002-broken/);
  expect(schemaVersion(db)).toBe(1);
  expect(tableNames(db)).not.toContain("half");
  expect(existsSync(path.join(backupDir, "before-v0002-20261205T100000Z.sqlite"))).toBe(true);
  db.close();
});

test("undoing the last change runs its undo file and lowers the version", async () => {
  const db = createDatabase(file);
  await migrate(db, { backupDir, now: fixedNow });
  await undoLast(db, { backupDir, now: () => new Date("2026-12-05T11:00:00Z") });
  expect(schemaVersion(db)).toBe(0);
  expect(tableNames(db)).not.toContain("list");
  db.close();
});

test("change files with Windows line endings work the same way", async () => {
  const dir = path.join(temp.path, "crlf");
  cpSync(realMigrations, dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    const target = path.join(dir, name);
    writeFileSync(target, readFileSync(target, "utf8").replace(/\r?\n/g, "\r\n"));
  }
  const db = createDatabase(file);
  await migrate(db, { backupDir, migrationsDir: dir, now: fixedNow });
  expect(schemaVersion(db)).toBe(1);
  db.close();
});

test("a change without its undo file fails to undo and names the file", async () => {
  const dir = path.join(temp.path, "no-undo");
  cpSync(realMigrations, dir, { recursive: true });
  const db = createDatabase(file);
  await migrate(db, { backupDir, migrationsDir: dir, now: fixedNow });
  const { rmSync } = await import("node:fs");
  rmSync(path.join(dir, "0001-create-list.down.sql"));
  await migrate(db, { backupDir, migrationsDir: dir, now: fixedNow });
  await expect(undoLast(db, { backupDir, migrationsDir: dir, now: fixedNow })).rejects.toThrow(
    /0001-create-list\.down\.sql/,
  );
  expect(schemaVersion(db)).toBe(1);
  db.close();
});

test("a database newer than every change file stops startup", async () => {
  const db = createDatabase(file);
  await migrate(db, { backupDir, now: fixedNow });
  db.prepare("UPDATE schema_version SET version = ?").run(99);
  await expect(migrate(db, { backupDir, now: fixedNow })).rejects.toThrow(/newer than this app/);
  db.close();
});

test("two change files with the same number are refused", async () => {
  const dir = path.join(temp.path, "duplicate");
  cpSync(realMigrations, dir, { recursive: true });
  writeFileSync(path.join(dir, "0001-other.up.sql"), "SELECT 1;\n");
  const db = createDatabase(file);
  await expect(migrate(db, { backupDir, migrationsDir: dir, now: fixedNow })).rejects.toThrow(/0001/);
  db.close();
});
