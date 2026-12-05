import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useTempDir } from "../../testing/temp-dir.ts";
import { createDatabase } from "../../list/infrastructure/database.ts";
import { migrate, undoLast } from "../../list/infrastructure/migrate.ts";
import { SignUpRequest } from "../domain/sign-up-request.ts";
import { SqliteSignUpRequests } from "./sqlite-sign-up-requests.ts";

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

function request(email: string, note: string | null = null) {
  const result = SignUpRequest.create({ email, displayName: "Ana", note }, new Date("2026-12-05T10:00:00Z"));
  if (!result.ok) throw new Error("bad test request");
  return result.request;
}

test("R-MEM-003: a request is saved once per email, ignoring letter case", async () => {
  const db = await newDatabase();
  const requests = new SqliteSignUpRequests(db);
  expect(requests.add(request("Ana@Example.com", "Hi"))).toBe("added");
  expect(requests.add(request("ana@example.com"))).toBe("already-asked");
  expect(db.prepare("SELECT email, email_key, display_name, note, sent_at, status FROM sign_up_request").all()).toEqual(
    [
      {
        email: "Ana@Example.com",
        email_key: "ana@example.com",
        display_name: "Ana",
        note: "Hi",
        sent_at: "2026-12-05T10:00:00.000Z",
        status: "Pending",
      },
    ],
  );
  db.close();
});

test("the sign-up table can be removed again with undo", async () => {
  const db = await newDatabase();
  await undoLast(db, { backupDir: path.join(temp.path, "backups") });
  expect(db.prepare("SELECT name FROM sqlite_master WHERE name = 'sign_up_request'").get()).toBeUndefined();
  db.close();
});
