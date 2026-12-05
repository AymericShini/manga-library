import { cpSync } from "node:fs";

cpSync("src/list/infrastructure/migrations", "dist/list/infrastructure/migrations", { recursive: true });
