import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import vitest from "@vitest/eslint-plugin";
import prettier from "eslint-config-prettier/flat";

const SEM_MOCKS =
  "Não use mocks: os testes acessam o servidor e o banco de verdade (veja o AGENTS.md).";

const eslintConfig = defineConfig([
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
  },
  ...nextVitals,
  {
    files: ["tests/**/*.test.js"],
    ...vitest.configs.recommended,
  },
  {
    // Inclui os arquivos de apoio, e não só os `*.test.js`.
    files: ["tests/**/*.js"],
    plugins: { vitest },
    rules: {
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          mock: SEM_MOCKS,
          doMock: SEM_MOCKS,
          importMock: SEM_MOCKS,
          mockObject: SEM_MOCKS,
          fn: SEM_MOCKS,
          spyOn: SEM_MOCKS,
          stubGlobal: SEM_MOCKS,
          stubEnv: SEM_MOCKS,
          useFakeTimers: SEM_MOCKS,
          setSystemTime: SEM_MOCKS,
        },
      ],
    },
  },
  // Desativa as regras do ESLint que conflitam com o Prettier.
  prettier,
  // Substitui os ignores padrão do eslint-config-next.
  globalIgnores([
    // Ignores padrão do eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
