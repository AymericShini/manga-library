import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useTempDir } from "../../testing/temp-dir.ts";
import { createDatabase, DatabaseMissingError, openDatabase } from "./database.ts";

let temp = useTempDir();
temp.cleanup();
beforeEach(() => {
  temp = useTempDir();
});
afterEach(() => temp.cleanup());

test("opening a missing database fails and creates no file", () => {
  const file = path.join(temp.path, "missing.sqlite");
  expect(() => openDatabase(file, { readOnly: false })).toThrow(DatabaseMissingError);
  expect(existsSync(file)).toBe(false);
});

test("creating a database refuses a file that already exists", () => {
  const file = path.join(temp.path, "list.sqlite");
  createDatabase(file).close();
  expect(() => createDatabase(file)).toThrow(/already exists/);
});

test("a read-only connection refuses writes", () => {
  const file = path.join(temp.path, "list.sqlite");
  const db = createDatabase(file);
  db.exec("CREATE TABLE t (v INTEGER)");
  db.close();
  const readOnly = openDatabase(file, { readOnly: true });
  expect(() => readOnly.exec("INSERT INTO t VALUES (1)")).toThrow();
  readOnly.close();
});
