import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      "@controllers": resolve(__dirname, "./src/controllers"),
      "@services": resolve(__dirname, "./src/services"),
      "@repositories": resolve(__dirname, "./src/repositories"),
      "@models": resolve(__dirname, "./src/models"),
      "@types": resolve(__dirname, "./src/types"),
      "@providers": resolve(__dirname, "./src/providers"),
      "@factories": resolve(__dirname, "./src/factories"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    exclude: ["node_modules", "dist", ".idea", ".git", ".cache"],
    coverage: {
      reporter: ["text", "json", "html"],
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/**/*.spec.ts", "src/index.ts"],
    },
  },
  esbuild: {
    target: "node18",
  },
});
