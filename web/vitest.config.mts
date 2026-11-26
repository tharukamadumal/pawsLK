import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    globals: true,
    testTimeout: 10000,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.spec.{ts,tsx}"],
    coverage: { include: ["src/**/*.{ts,tsx}"], exclude: ["src/**/*.spec.*", "src/test/**", "src/components/Paws.tsx", "src/components/PetPhoto.tsx", "src/app/layout.tsx"] },
  },
});
