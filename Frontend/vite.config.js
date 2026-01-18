import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";
import { visualizer } from "rollup-plugin-visualizer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    process.env.CI
      ? null
      : visualizer({
          filename: "bundle-report.html",
          open: true,
          gzipSize: true,
          brotliSize: true,
        }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@admin": path.resolve(__dirname, "src/admin"),
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: true,
    port: 5173,
    hmr: { overlay: true },
  },
});
