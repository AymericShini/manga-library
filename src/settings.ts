import { z } from "zod";

const text = z.string().trim().min(1);

const storageSchema = z.object({ DATABASE_PATH: text, BACKUP_DIR: text });
const serverSchema = storageSchema.extend({
  HOST: text,
  PORT: text.regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(65535)),
  PUBLIC_ORIGIN: text
    .refine(
      (value) => URL.canParse(value) && new URL(value).origin === value && /^https?:$/.test(new URL(value).protocol),
    )
    .default("http://localhost:5173"),
});

export type StorageSettings = { readonly databasePath: string; readonly backupDir: string };
export type Settings = StorageSettings & {
  readonly host: string;
  readonly port: number;
  readonly publicOrigin: string;
};

type Env = Readonly<Record<string, string | undefined>>;

function parse<T extends z.ZodType>(schema: T, env: Env): z.infer<T> {
  const result = schema.safeParse(env);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => String(issue.path[0])))].join(", ");
    throw new Error(`Missing or invalid settings: ${names}. See .env.example.`);
  }
  return result.data;
}

export function loadStorageSettings(env: Env): StorageSettings {
  const s = parse(storageSchema, env);
  return { databasePath: s.DATABASE_PATH, backupDir: s.BACKUP_DIR };
}

export function loadSettings(env: Env): Settings {
  const s = parse(serverSchema, env);
  return {
    databasePath: s.DATABASE_PATH,
    backupDir: s.BACKUP_DIR,
    host: s.HOST,
    port: s.PORT,
    publicOrigin: s.PUBLIC_ORIGIN,
  };
}
