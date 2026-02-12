## 3. Chrome Extension Architecture & Data Model

This document captures the technical architecture for the CurlyPrompt Chrome extension and how it stays aligned with the broader CurlyPrompt platform and future Google Drive–based storage.

---

### 3.1 High-Level Goals

- Provide a **fast, modern Chrome extension UI** for building, managing, and using prompt templates.
- Implement a **clean separation** between:
  - UI (React + Tailwind + shadcn/ui),
  - Business logic (template parsing, generation),
  - Storage (local vs Google Drive).
- Design extension storage in a way that can be migrated from `chrome.storage.local` to **Google Account + Google Drive** with minimal refactoring.

---

### 3.2 Tech Stack (Extension)

- **Extension platform**
  - Chrome Extension **Manifest V3**.
  - Service worker–based background script.
  - Content scripts for AI website integration.

- **UI**
  - **React** for popup and options UI.
  - **Tailwind CSS** for utility-first styling.
  - **shadcn/ui** components for accessible, consistent primitives.

- **Logic & typing**
  - **TypeScript** across background, content scripts, and UI.
  - Shared type definitions for templates and variables.

---

### 3.3 File & Module Layout (Planned)

**Root**

- `README.md` – project summary.
- `docs/` – product and architecture documents.
- `package.json` – dependencies and scripts.
- `tsconfig.json` – TypeScript configuration.
- `tailwind.config.*` – Tailwind setup.
- `postcss.config.*` – PostCSS setup.
- `vite.config.*` (or equivalent bundler) – bundles TS/TSX into extension assets.

**Extension bundle**

- `extension/manifest.json`
- `extension/popup.html`
- `extension/options.html`
- `extension/assets/` (icons, CSS, built JS bundles, etc.).

**Source (TypeScript/React)**

- `src/extension/background.ts`
  - Chrome MV3 service worker.
  - Listens for messages from popup and content scripts.
  - Orchestrates storage access and prompt injection.
- `src/extension/content-chatgpt.ts`
  - Injects prompts into ChatGPT.
  - Locates the correct input element and simulates user input.
- `src/extension/content-claude.ts` (future)
- `src/extension/content-gemini.ts` (future)
- `src/extension/popup/main.tsx`
  - React entry point for popup UI.
- `src/extension/options/main.tsx`
  - React entry point for options/settings UI.
- `src/extension/components/*`
  - `TemplateList.tsx` – list, search, favorite, tag filters.
  - `TemplateEditor.tsx` – raw template editor with variable detection.
  - `VariableConfigPanel.tsx` – variable configuration UI.
  - `PromptForm.tsx` – dynamic form rendering from variable configs.
  - `PromptPreview.tsx` – real-time generated prompt preview.
  - `ShareTemplateDialog.tsx` – JSON/Base64 export UI.

**Shared libraries**

- `src/lib/types.ts`
- `src/lib/templateParser.ts`
- `src/lib/promptGenerator.ts`
- `src/lib/storage/index.ts`
- `src/lib/storage/localStorageProvider.ts`
- `src/lib/storage/googleDriveStorageProvider.ts` (stub initially)
- `src/lib/sharing.ts`

---

### 3.4 Data Model (Extension)

The extension’s template model is designed to be compatible with both:

- The **PRD** template structure, and
- The **backend prompt record** described in the platform vision.

#### 3.4.1 Variable Configuration

```ts
type VariableType = "text" | "textarea" | "select" | "number" | "boolean";

interface VariableConfig {
  key: string;             // Derived from `{{key}}` in the template
  label: string;           // Human-readable field label
  type: VariableType;
  required: boolean;
  defaultValue?: string | number | boolean;
  options?: string[];      // For `select` type
  description?: string;
}
```

#### 3.4.2 Template (Extension)

```ts
type TemplateSource = "local" | "remote";

interface Template {
  id: string;              // Local UUID
  remoteId?: string;       // Backend `_id` when imported from web platform
  source: TemplateSource;  // "local" or "remote"

  name: string;
  description?: string;
  template: string;        // Raw template text with `{{variable}}` placeholders
  variables: VariableConfig[];

  tags: string[];
  category?: string;

  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}
```

#### 3.4.3 Storage Shape

All templates are stored under a single key in extension storage:

```ts
interface TemplateStore {
  templates: Template[];
}
```

The underlying storage provider (local vs Google Drive) owns how this data is persisted.

---

### 3.5 Template Parsing & Prompt Generation

#### 3.5.1 Variable Detection

`templateParser.ts` exposes:

```ts
function parseVariables(template: string): string[];
```

- Uses a regex for `{{variable}}` patterns:
  - Example: `/\{\{(.*?)\}\}/g` (with care to avoid nested/escaped braces).
- Returns **unique** variable keys in order of first appearance.
- `TemplateEditor` uses this on each change to:
  - Add new `VariableConfig` entries for new keys.
  - Remove configs for variables no longer present in the template.

#### 3.5.2 Prompt Generation

`promptGenerator.ts` exposes:

```ts
function generatePrompt(
  template: string,
  variables: VariableConfig[],
  values: Record<string, unknown>
): string;
```

Replacement logic:

1. For each `{{key}}` placeholder in the template:
   - If `values[key]` is provided and non-empty, use that.
   - Else if `VariableConfig.defaultValue` exists, use that.
   - Else, replace with an empty string.
2. Return the final prompt string.

This function is used both in:

- The **popup preview**, and
- The final **“Insert into ChatGPT / Copy Prompt”** actions.

---

### 3.6 Storage Abstraction (Local + Google Drive)

To support both local storage and an eventual migration to **Google Account + Google Drive**, storage is abstracted behind a provider interface.

#### 3.6.1 Storage Provider Interface

```ts
interface StorageProvider {
  getTemplates(): Promise<TemplateStore>;
  saveTemplates(store: TemplateStore): Promise<void>;
}
```

Additional helper methods (e.g., `upsertTemplate`, `deleteTemplate`) are implemented in a higher-level `templateService` that sits on top of this provider.

#### 3.6.2 Local Storage Provider (MVP)

`localStorageProvider.ts`:

- Implements `StorageProvider` using `chrome.storage.local`.
- This is the **default provider** for the MVP.
- All reads/writes go through this provider via `templateService`.

#### 3.6.3 Google Drive Storage Provider (Future)

`googleDriveStorageProvider.ts` (stub for now):

- Implements the same `StorageProvider` interface but:
  - Uses Google OAuth (via the user’s Google account).
  - Stores a single JSON blob (or per-template file) in Google Drive.
- The extension would:
  - Ask the user to sign in with Google.
  - Store tokens/credentials securely.
  - Sync the `TemplateStore` with Drive.

For the MVP, this provider will be present as a **placeholder implementation** (e.g., throwing "not implemented"). The architecture and interfaces are designed so we can:

- Switch the active provider (local vs Drive) via a simple configuration flag.
- Or support a **hybrid model**: local cache with periodic Drive sync.

---

### 3.7 Core User Flows (Extension)

#### 3.7.1 Template Creation & Editing

1. User opens the popup.
2. In the “Editor” view:
   - Writes or edits the template text.
   - `parseVariables` runs on each change.
   - Variable list updates automatically.
3. User configures variables in `VariableConfigPanel`.
4. Changes auto-save via `templateService` (debounced).

#### 3.7.2 Prompt Filling & Preview

1. User selects a template from `TemplateList`.
2. `PromptForm` renders fields based on `variables`.
3. As user types, `generatePrompt` produces the final text.
4. `PromptPreview` displays the result in real time.

#### 3.7.3 Injecting into AI Websites

1. User clicks **“Insert into ChatGPT”** in the popup.
2. Popup sends a message with the generated prompt to `background`.
3. Background:
   - Detects the active tab and URL.
   - Chooses the appropriate content script/logic (ChatGPT, Claude, Gemini, or fallback).
   - Injects the prompt into the site’s input box (content script) and optionally triggers submit.
4. If the site is unsupported, the popup:
   - Falls back to **“Copy to clipboard”** behavior.

---

### 3.8 Manifest & Permissions

The extension’s `manifest.json` (MV3) will request:

- `"permissions"`:
  - `"storage"` – for `chrome.storage.local`.
  - `"activeTab"` – to access the current tab for injection.
  - `"scripting"` – to inject scripts into AI sites.
- `"host_permissions"`:
  - `"https://chat.openai.com/*"`
  - `"https://claude.ai/*"`
  - `"https://gemini.google.com/*"`

When Google Drive integration is implemented, additional OAuth-related permissions and scopes will be added as needed.

