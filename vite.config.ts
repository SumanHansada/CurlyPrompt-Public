import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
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
  plugins: [devDashboardUrl(), react()],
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
        contentChatGPT: resolve(__dirname, "src/extension/content-chatgpt.ts")
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === "background") return "background.js";
          if (chunk.name === "contentChatGPT") return "content-chatgpt.js";
          return "[name].js";
        }
      }
    }
  }
});

