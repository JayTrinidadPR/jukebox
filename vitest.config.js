import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig } from "vitest/config";

export default defineConfig(() => {
  if (existsSync(".env")) {
    loadEnvFile(".env");
  }

  return {
    test: {},
  };
});
