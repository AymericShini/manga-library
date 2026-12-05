import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useTempDir } from "../../testing/temp-dir.ts";
import { createDatabase } from "./database.ts";
import { migrate } from "./migrate.ts";
import { SqliteMangaListReader } from "./sqlite-manga-list-reader.ts";

let temp = useTempDir();
temp.cleanup();
beforeEach(() => {
  temp = useTempDir();
});
afterEach(() => temp.cleanup());

async function newDatabase() {
  const db = createDatabase(path.join(temp.path, `list-${crypto.randomUUID()}.sqlite`));
  await migrate(db, { backupDir: path.join(temp.path, "backups") });
  return db;
}

test("a new database holds a private list", async () => {
  const db = await newDatabase();
  expect(new SqliteMangaListReader(db).load().visibility).toBe("Private");
  db.close();
});

test("a saved public list is read as public", async () => {
  const db = await newDatabase();
  db.prepare("INSERT INTO list (id, visibility) VALUES (1, ?)").run("Public");
  expect(new SqliteMangaListReader(db).load().visibility).toBe("Public");
  db.close();
});
