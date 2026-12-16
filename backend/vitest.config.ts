import { defineConfig } from "vitest/config";

// The .env file is gitignored, so config.ts would exit(1) on a fresh clone.
// These defaults keep unit tests hermetic; nothing here opens a database.
export default defineConfig({
  test: {
    env: {
      DATABASE_URL: "postgresql://nemo:test@127.0.0.1:5432/nemo_test",
      JWT_SECRET: "nemo-unit-test-secret-16-chars",
    },
  },
});
