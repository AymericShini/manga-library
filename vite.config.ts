import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const server = `http://127.0.0.1:${env.PORT ?? "3000"}`;
  return {
    plugins: [react()],
    build: { outDir: "dist/web", emptyOutDir: true },
    server: { proxy: { "/api": server, "/health": server } },
  };
});
