import { expect, test } from "vitest";
import { loadSettings, loadStorageSettings } from "./settings.ts";

const complete = { DATABASE_PATH: "data/list.sqlite", BACKUP_DIR: "data/backups", HOST: "127.0.0.1", PORT: "3000" };

test("all settings are read", () => {
  expect(loadSettings(complete)).toEqual({
    databasePath: "data/list.sqlite",
    backupDir: "data/backups",
    host: "127.0.0.1",
    port: 3000,
    publicOrigin: "http://localhost:5173",
  });
});

test("the public address defaults to the development page, which only this computer opens", () => {
  expect(loadSettings(complete).publicOrigin).toBe("http://localhost:5173");
});

test("the public address is read as an origin", () => {
  expect(loadSettings({ ...complete, PUBLIC_ORIGIN: "https://list.example.com" }).publicOrigin).toBe(
    "https://list.example.com",
  );
});

test.each([
  "list.example.com",
  "https://list.example.com/",
  "https://list.example.com/sign-up",
  "ftp://list.example.com",
])("a public address of %j stops startup", (value) => {
  expect(() => loadSettings({ ...complete, PUBLIC_ORIGIN: value })).toThrow(/PUBLIC_ORIGIN/);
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
