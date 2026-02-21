import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { visualizer } from "rollup-plugin-visualizer";
import { resolve } from "node:path";

function devDashboardUrl(): import("vite").Plugin {
  return {
    name: "dev-dashboard-url",
    configureServer(server) {
      server.httpServer?.once("listening", () => {
        const addr = server.httpServer?.address();
        const port = typeof addr === "object" && addr !== null && "port" in addr ? addr.port : 5173;
        console.log(`  ➜  Dashboard: http://localhost:${port}/extension/index.html`);
      });
    }
  };
}

export default defineConfig({
  plugins: [
    devDashboardUrl(),
    react(),
    process.env.ANALYZE === "true" &&
      visualizer({
        open: true,
        filename: "bundle-report.html",
        gzipSize: true,
        brotliSize: true,
        template: "treemap",
      }),
  ],
  server: {
    open: "/extension/index.html"
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src")
    }
  },
  base: "./",
  build: {
    outDir: "extension/dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "extension/popup.html"),
        index: resolve(__dirname, "extension/index.html"),
        background: resolve(__dirname, "src/extension/background.ts"),
        contentScript: resolve(__dirname, "src/extension/content-script.ts"),
        bridge: resolve(__dirname, "src/extension/content-script-bridge.ts")
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === "background") return "background.js";
          if (chunk.name === "contentScript") return "content-script.js";
          if (chunk.name === "bridge") return "content-script-bridge.js";
          return "[name].js";
        }
      }
    }
  }
});

