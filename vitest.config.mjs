import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Sobe o servidor antes dos testes e o desliga no final.
    globalSetup: "./tests/servidor.js",
  },
});
