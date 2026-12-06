import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: [".e2b.app"],
    strictPort: true
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: [".e2b.app"]
  },
  build: {
    target: "es2020",
    sourcemap: true
  }
});
