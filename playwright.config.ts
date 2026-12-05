import path from "node:path";
import { defineConfig } from "@playwright/test";

const port = 3100;
const dataDir = path.resolve(".e2e", String(Date.now()));

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { browserName: "chromium", viewport: { width: 375, height: 812 } } },
  ],
  webServer: {
    command: "npm run build && node dist/cli/db.js init && node dist/main.js",
    url: `http://127.0.0.1:${port}/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_PATH: path.join(dataDir, "list.sqlite"),
      BACKUP_DIR: path.join(dataDir, "backups"),
      HOST: "127.0.0.1",
      PORT: String(port),
      PUBLIC_ORIGIN: `http://127.0.0.1:${port}`,
    },
  },
});
