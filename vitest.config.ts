import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/list/**/*.ts"],
      exclude: ["src/list/interface/web/**", "src/**/*.test.ts"],
      thresholds: { lines: 80 },
      reporter: ["text-summary"],
    },
  },
});
