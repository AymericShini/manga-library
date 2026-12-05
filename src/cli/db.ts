import { rmSync } from "node:fs";
import { loadStorageSettings } from "../settings.ts";
import { createDatabase, openDatabase } from "../list/infrastructure/database.ts";
import { migrate, schemaVersion, undoLast } from "../list/infrastructure/migrate.ts";

type Env = Readonly<Record<string, string | undefined>>;

export async function runDatabaseCommand(command: string, env: Env): Promise<string> {
  const settings = loadStorageSettings(env);
  const options = { backupDir: settings.backupDir };
  if (command === "init") {
    const db = createDatabase(settings.databasePath);
    try {
      await migrate(db, options);
      return `Created a new database at version ${schemaVersion(db)}.`;
    } catch (error) {
      db.close();
      rmSync(settings.databasePath, { force: true });
      throw error;
    } finally {
      if (db.isOpen) db.close();
    }
  }
  if (command === "migrate" || command === "undo") {
    const db = openDatabase(settings.databasePath, { readOnly: false });
    try {
      await (command === "migrate" ? migrate(db, options) : undoLast(db, options));
      return `The database is at version ${schemaVersion(db)}.`;
    } finally {
      db.close();
    }
  }
  throw new Error(`Unknown command "${command}". Use init, migrate or undo.`);
}

if (import.meta.main) {
  runDatabaseCommand(process.argv[2] ?? "", process.env).then(
    (message) => console.log(message),
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    },
  );
}
