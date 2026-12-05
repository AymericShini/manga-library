import { expect, test } from "vitest";
import { loadSettings, loadStorageSettings } from "./settings.ts";

const complete = { DATABASE_PATH: "data/list.sqlite", BACKUP_DIR: "data/backups", HOST: "127.0.0.1", PORT: "3000" };

test("all four settings are read", () => {
  expect(loadSettings(complete)).toEqual({
    databasePath: "data/list.sqlite",
    backupDir: "data/backups",
    host: "127.0.0.1",
    port: 3000,
  });
});

test("a missing database path stops startup and names the setting", () => {
  const { DATABASE_PATH: _omitted, ...rest } = complete;
  expect(() => loadSettings(rest)).toThrow(/DATABASE_PATH/);
});

test("an empty backup folder stops startup and names the setting", () => {
  expect(() => loadSettings({ ...complete, BACKUP_DIR: " " })).toThrow(/BACKUP_DIR/);
});

test("a port that is not a number stops startup", () => {
  expect(() => loadSettings({ ...complete, PORT: "web" })).toThrow(/PORT/);
});

test("database commands need only the storage settings", () => {
  expect(loadStorageSettings({ DATABASE_PATH: "a.sqlite", BACKUP_DIR: "b" })).toEqual({
    databasePath: "a.sqlite",
    backupDir: "b",
  });
});

test("an empty port stops startup instead of picking a random one", () => {
  expect(() => loadSettings({ ...complete, PORT: "" })).toThrow(/PORT/);
});
