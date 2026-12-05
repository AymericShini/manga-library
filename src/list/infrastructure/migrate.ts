import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { backup, DatabaseSync } from "node:sqlite";

export type MigrationOptions = {
  readonly backupDir: string;
  readonly migrationsDir?: string;
  readonly now?: () => Date;
};

type Migration = { readonly version: number; readonly name: string; readonly up: string; readonly down: string };

const defaultMigrationsDir = fileURLToPath(new URL("./migrations/", import.meta.url));

export function schemaVersion(db: DatabaseSync): number {
  db.exec("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)");
  const row = db.prepare("SELECT version FROM schema_version").get();
  if (row === undefined) {
    db.prepare("INSERT INTO schema_version (version) VALUES (?)").run(0);
    return 0;
  }
  return Number(row.version);
}

export async function migrate(db: DatabaseSync, options: MigrationOptions): Promise<void> {
  const current = schemaVersion(db);
  for (const migration of readMigrations(options.migrationsDir).filter((m) => m.version > current)) {
    await backupBefore(db, migration.version, options);
    apply(db, migration, migration.up, migration.version);
  }
}

export async function undoLast(db: DatabaseSync, options: MigrationOptions): Promise<void> {
  const current = schemaVersion(db);
  if (current === 0) return;
  const migration = readMigrations(options.migrationsDir).find((m) => m.version === current);
  if (!migration) throw new Error(`No change file for version ${current}.`);
  await backupBefore(db, current, options, "before-undo");
  apply(db, migration, migration.down, current - 1);
}

function readMigrations(dir = defaultMigrationsDir): Migration[] {
  return readdirSync(dir)
    .map((file) => /^(\d{4})-([a-z0-9-]+)\.up\.sql$/.exec(file))
    .filter((match) => match !== null)
    .map(([file, version, label]) => {
      const name = `${version}-${label}`;
      return {
        version: Number(version),
        name,
        up: readFileSync(path.join(dir, file), "utf8"),
        down: readFileSync(path.join(dir, `${name}.down.sql`), "utf8"),
      };
    })
    .sort((a, b) => a.version - b.version);
}

async function backupBefore(db: DatabaseSync, version: number, options: MigrationOptions, prefix = "before"): Promise<void> {
  mkdirSync(options.backupDir, { recursive: true });
  const stamp = (options.now ?? (() => new Date()))().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const target = path.join(options.backupDir, `${prefix}-v${String(version).padStart(4, "0")}-${stamp}.sqlite`);
  await backup(db, target);
  const copy = new DatabaseSync(target, { readOnly: true });
  try {
    const result = copy.prepare("PRAGMA integrity_check").get();
    if (result?.integrity_check !== "ok") throw new Error(`The backup at ${target} failed its check.`);
  } finally {
    copy.close();
  }
}

function apply(db: DatabaseSync, migration: Migration, sql: string, newVersion: number): void {
  db.exec("BEGIN");
  try {
    db.exec(sql);
    db.prepare("UPDATE schema_version SET version = ?").run(newVersion);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw new Error(`Database change ${migration.name} failed. Nothing was changed.`, { cause: error });
  }
}
