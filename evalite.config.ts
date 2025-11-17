import { defineConfig } from "evalite/config";
import viteConfig from "./vite.config";

export default defineConfig({
  viteConfig,
  testTimeout: 120_000, // 2 min
  maxConcurrency: 100, // Run up to 100 tests in parallel
  scoreThreshold: 80, // Fail if average score < 80
  hideTable: false,
});
