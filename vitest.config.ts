/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/__tests__/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportOnFailure: true,
      include: ["src/lib/**", "src/extension/components/**", "src/extension/options/**", "src/components/**"],
      exclude: [
        "**/*.test.{ts,tsx}",
        "**/__tests__/**",
        "**/setup.ts",
        "**/*.d.ts",
      ],
      outputDir: "./coverage",
    },
  },
});
