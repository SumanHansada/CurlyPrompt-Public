import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { resolve } from "node:path";

// Vite config tailored for a Chrome extension:
// - Builds React popup/options UIs.
// - Bundles background and content scripts.

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "extension/dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "extension/popup.html"),
        options: resolve(__dirname, "extension/options.html"),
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

