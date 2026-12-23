/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base "/" because the site is served from a custom domain root (daniel.metzner.uk)
export default defineConfig({
  plugins: [react()],
  base: "/",
  // transformers.js ships its own prebuilt wasm/ort — let Vite leave it alone
  optimizeDeps: { exclude: ["@huggingface/transformers"] },
  // Keep light-dark() as it is: the fallback Vite writes for older browsers is resolved once
  // on :root and breaks parts that are always dark (the terminal, the scenes).
  build: { cssTarget: ["chrome123", "firefox120", "safari17.5"] },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
