import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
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

