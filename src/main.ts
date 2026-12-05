import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { getPublicList } from "./list/application/get-public-list.ts";
import { databaseIsHealthy, openDatabase } from "./list/infrastructure/database.ts";
import { migrate } from "./list/infrastructure/migrate.ts";
import { SqliteMangaListReader } from "./list/infrastructure/sqlite-manga-list-reader.ts";
import { buildServer } from "./list/interface/http/server.ts";
import { askToJoin } from "./membership/application/ask-to-join.ts";
import { SqliteSignUpRequests } from "./membership/infrastructure/sqlite-sign-up-requests.ts";
import { loadSettings } from "./settings.ts";

type Env = Readonly<Record<string, string | undefined>>;

export async function createApp(env: Env) {
  const settings = loadSettings(env);
  const db = openDatabase(settings.databasePath, { readOnly: false });
  let app;
  try {
    await migrate(db, { backupDir: settings.backupDir });
    const reader = new SqliteMangaListReader(db);
    const signUpRequests = new SqliteSignUpRequests(db);
    const webRoot = fileURLToPath(new URL("./web/", import.meta.url));
    app = buildServer({
      publicList: () => getPublicList(reader),
      askToJoin: (input) => askToJoin(signUpRequests, input, () => new Date()),
      publicOrigin: settings.publicOrigin,
      health: () => databaseIsHealthy(db),
      webRoot: existsSync(webRoot) ? webRoot : null,
      log: (entry) => console.log(JSON.stringify(entry)),
    });
  } catch (error) {
    db.close();
    throw error;
  }
  return {
    app,
    settings,
    close: async () => {
      await app.close();
      db.close();
    },
  };
}

if (import.meta.main) {
  try {
    const { app, settings, close } = await createApp(process.env);
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      process.once(signal, () => {
        close().catch((error: unknown) => console.error(error instanceof Error ? error.message : error));
      });
    }
    await app.listen({ host: settings.host, port: settings.port }).catch(async (error: unknown) => {
      await close();
      throw error;
    });
    console.log(`Listening on http://${settings.host}:${settings.port}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
