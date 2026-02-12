CurlyPrompt
===========

CurlyPrompt is a **prompt template builder and injector** for AI tools, packaged as a Chrome extension and designed to grow into a full **Prompt Library Platform** (the "GitHub for prompts").

The core idea: author prompts once using **`{{variable}}` placeholders**, then reuse them via a structured UI that renders variables as form fields and generates the final prompt dynamically.

For detailed product requirements and platform vision, see the markdown documents in `docs/`.

---

## Current Status

- **Chrome extension (MVP, in progress)**
  - **Template editor** with `{{variable}}` placeholder syntax.
  - **Variable auto-detection** and simple value inputs.
  - **Live preview** of the final prompt as variables are filled.
  - **Extension UX** runs as a **full-page tab** when you click the toolbar icon.
  - **Injection plumbing scaffolded** (background + ChatGPT content script); UI controls to trigger injection will be added next.
  - Storage abstraction in place with `chrome.storage.local` as the first provider, and a stub for Google Drive.
- **Future web platform (not yet implemented)**
  - `curlyprompt.app` – public prompt library, search, categories, sharing, import into extension.

---

## Tech Stack

- **Extension**
  - Manifest V3 Chrome extension.
  - React + TypeScript + Vite.
  - Tailwind CSS (utility classes; shadcn/ui-style layout, ready for components from [shadcn/ui docs](https://ui.shadcn.com/docs/components)).
  - Background service worker and content scripts in TypeScript.
- **Styling**
  - Tailwind CSS v4 via `@tailwindcss/postcss`.
- **Build tooling**
  - Vite multi-entry build producing `popup`, `options`, `background`, and `content-chatgpt` bundles.

---

## Placeholder Syntax

- **Syntax**: `{{variable_name}}`
- Example:

  ```text
  Write a {{platform}} post about {{topic}} for {{audience}} in {{location}}.
  ```

- Variables are:
  - Auto-detected from the template text.
  - Turned into input fields in the UI.
  - Used to generate the final prompt with appropriate fallbacks (user value → default value → empty).

---

## Project Structure

- **Root**
  - `package.json` – scripts and dependencies.
  - `tsconfig.json` – TypeScript configuration.
  - `tailwind.config.cjs`, `postcss.config.cjs` – Tailwind + PostCSS setup.
  - `vite.config.ts` – Vite build config for extension assets.
  - `docs/` – product and architecture documents:
    - `01-product-requirements.md`
    - `02-platform-and-future-vision.md`
    - `03-extension-architecture-and-data-model.md`
- **Source (TypeScript/React)**
  - `src/index.css` – Tailwind layers.
  - `src/lib/types.ts` – shared types (`Template`, `VariableConfig`, etc.).
  - `src/lib/templateParser.ts` – parses `{{variable}}` placeholders.
  - `src/lib/promptGenerator.ts` – expands templates into final prompts.
  - `src/lib/storage/*` – storage abstraction (`StorageProvider`, local + Google Drive stub).
  - `src/extension/background.ts` – MV3 background service worker (full-page launcher + injection handling).
  - `src/extension/content-chatgpt.ts` – ChatGPT content script to write the prompt into the input.
  - `src/extension/popup/main.tsx` – main full-page CurlyPrompt UI.
  - `src/extension/options/main.tsx` – options/settings UI scaffold.
- **Extension bundle**
  - `extension/manifest.json` – extension manifest.
  - `extension/icons/` – extension icons.
  - `extension/popup.html` – HTML shell for the popup/full-page UI (used as a Vite entry).
  - `extension/options.html` – HTML shell for options page (Vite entry).
  - `extension/popup.js` – thin wrapper that imports the built `dist/popup.js`.
  - `extension/options.js` – thin wrapper that imports the built `dist/options.js`.
  - `extension/dist/` – Vite build output (JS/CSS/HTML).
  - `extension/assets/` – copied Vite asset files (JS/CSS) for the packed extension.

---

## Development Workflow

### Install dependencies

```bash
npm install
```

### Run the dev server (for UI development)

- Start Vite:

  ```bash
  npm run dev
  ```

- Open these URLs in a regular browser tab:
  - `http://localhost:5173/extension/popup.html` – main CurlyPrompt UI.
  - `http://localhost:5173/extension/options.html` – options page.

This mode gives you hot-reload and is ideal while iterating on React/Tailwind UI.

---

## Building and Loading the Extension in Chrome

### 1. Build extension assets

There are two build commands:

- **Plain Vite build** (mostly for local testing):

  ```bash
  npm run build
  ```

- **Extension-ready build** (recommended before loading/reloading in Chrome):

  ```bash
  npm run build:ext
  ```

`build:ext` will:

- Run `vite build` (output into `extension/dist`).
- Copy the generated `dist/assets/*` into `extension/assets/`, so the extension can load them under `/assets/...` URLs.

### 2. Load the extension in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked**.
4. Select the `extension` directory (the one containing `manifest.json`).
5. After making code changes, run `npm run build:ext` again and click **Reload** on the CurlyPrompt card in `chrome://extensions`.

---

## Using the Extension (Current Behavior)

- **Launch**
  - Click the CurlyPrompt icon in the Chrome toolbar.
  - The background script opens a **full-page tab** pointing at `dist/extension/popup.html`.

- **On the CurlyPrompt page**
  - **Template editor**:
    - Edit the template text with `{{variable}}` placeholders.
  - **Variables section**:
    - Automatically shows detected variable keys as inputs.
  - **Preview section**:
    - Displays the generated final prompt in real time as you type variable values.

- **Injection**
  - Background and ChatGPT content scripts are wired for injection via messaging.
  - UI controls to trigger “Insert into ChatGPT” / “Copy prompt” will be implemented next; for now the main focus is template editing and preview.

---

## Notes for Contributors / Future Work

- **Storage providers**
  - `LocalStorageProvider` is production-ready for MVP using `chrome.storage.local`.
  - `GoogleDriveStorageProvider` is a stub; it will eventually handle Google Account + Drive sync.
- **Web platform**
  - The `docs/02-platform-and-future-vision.md` file describes the future `curlyprompt.app` hub, public templates, search, and marketplace.
- **UI components**
  - The React/Tailwind UI is structured to be compatible with shadcn/ui components so we can progressively introduce richer components from [shadcn/ui](https://ui.shadcn.com/docs/components) without major refactoring.

---

© Suman Hansada. All rights reserved.

