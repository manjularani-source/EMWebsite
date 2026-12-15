import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: {
    "@": fileURLToPath(new URL("./src", import.meta.url)),
    // Next.js uses this package to keep server code out of the browser; it has no meaning in tests.
    "server-only": fileURLToPath(new URL("./tests/unit/empty.ts", import.meta.url)),
  } },
  test: { include: ["tests/unit/**/*.test.ts"] },
});
