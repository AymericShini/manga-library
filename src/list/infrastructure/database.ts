import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export class DatabaseMissingError extends Error {
  constructor(file: string) {
    super(`No database at ${file}. Run "npm run db:init" once to create a new one.`);
    this.name = "DatabaseMissingError";
  }
}

export function openDatabase(file: string, options: { readOnly: boolean }): DatabaseSync {
  if (!existsSync(file)) throw new DatabaseMissingError(file);
  return new DatabaseSync(file, { readOnly: options.readOnly });
}

export function createDatabase(file: string): DatabaseSync {
  if (existsSync(file)) throw new Error(`A database already exists at ${file}.`);
  mkdirSync(path.dirname(file), { recursive: true });
  return new DatabaseSync(file);
}

export function databaseIsHealthy(db: DatabaseSync): boolean {
  try {
    db.prepare("SELECT version FROM schema_version").get();
    return true;
  } catch {
    return false;
  }
}
