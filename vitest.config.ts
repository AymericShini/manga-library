import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/list/**/*.ts", "src/membership/**/*.ts"],
      exclude: ["src/list/interface/web/**", "src/**/*.test.ts", "src/**/*.test.tsx"],
      thresholds: { lines: 80 },
      reporter: ["text-summary"],
    },
  },
});
