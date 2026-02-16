## 3. Chrome Extension Architecture & Data Model

This document captures the technical architecture for the CurlyPrompt Chrome extension and how it stays aligned with the broader CurlyPrompt platform and future Google Drive-based storage.

---

### 3.1 High-Level Goals

- Provide a **fast, modern Chrome extension UI** for building, managing, and using prompt templates.
- Implement a **clean separation** between:
  - UI (React + Tailwind + shadcn/ui),
  - Business logic (template parsing, generation, conditionals, system/global variables),
  - Storage (local vs Google Drive).
- Design extension storage in a way that can be migrated from `chrome.storage.local` to **Google Account + Google Drive** with minimal refactoring.

---

### 3.2 Tech Stack (Extension)

- **Extension platform**
  - Chrome Extension **Manifest V3**.
  - Service worker-based background script.
  - Single content script for AI website integration (ChatGPT, Claude, Gemini).
  - **Side panel** UI (`sidePanel` permission; opens on icon click).

- **UI**
  - **React 19** for popup/side panel and dashboard/editor UI.
  - **Tailwind CSS v4** for utility-first styling (via `@tailwindcss/postcss`).
  - **shadcn/ui** components for accessible, consistent primitives (Radix UI + CVA + cn).
  - **i18next** for internationalization (10 languages: en, ja, zh, hi, ru, ko, de, es, pt, id).

- **Logic & typing**
  - **TypeScript** (strict mode) across background, content scripts, and UI.
  - Shared type definitions for templates, variables, tags, and versions.
  - Path alias `@/*` → `./src/*` (tsconfig + vite).

- **Build**
  - **Vite 7** with SWC (`@vitejs/plugin-react-swc`).
  - Multi-entry build: `popup.html`, `index.html`, `background.ts`, `content-script.ts`.
  - Output to `extension/dist/`.

---

### 3.3 File & Module Layout

**Root**

- `README.md` – project summary.
- `docs/` – product and architecture documents.
- `package.json` – dependencies and scripts.
- `tsconfig.json` – TypeScript configuration.
- `tailwind.config.cjs` – Tailwind v4 setup (`darkMode: "selector"`).
- `postcss.config.cjs` – PostCSS (Tailwind + Autoprefixer).
- `vite.config.ts` – Vite multi-entry build config.
- `vitest.config.ts` – Unit/integration test config.
- `playwright.config.ts` – E2E test config.

**Extension bundle**

- `extension/manifest.json` – MV3 manifest with side panel.
- `extension/popup.html` – Side panel/popup entry.
- `extension/index.html` – Dashboard/editor full-page entry.
- `extension/popup.css` – Side panel layout styles.
- `extension/icons/` – Extension icons (16/32/48/128 px).
- `extension/dist/` – Vite build output (gitignored).

**Source (TypeScript/React)**

- `src/index.css` – Tailwind v4 config (`@theme`, `@variant`, `@layer`).
- `src/i18n.ts` – i18next initialization with 10 locale bundles.
- `src/locales/` – Translation JSON files (en, ja, zh, hi, ru, ko, de, es, pt, id).
- `src/extension/background.ts`
  - Chrome MV3 service worker.
  - Opens side panel on icon click (`sidePanel.setPanelBehavior`).
  - Handles messages: `PING`, `OPEN_DASHBOARD`, `OPEN_SETTINGS`, `INJECT_PROMPT`.
- `src/extension/content-script.ts`
  - Single content script for ChatGPT, Claude, and Gemini.
  - Detects platform by hostname, finds input element, injects prompt.
- `src/extension/version.ts` – Reads version from manifest.
- `src/extension/popup/main.tsx`
  - React entry point for side panel/popup UI.
  - Template selector, variable form, live preview, inject/copy actions.
- `src/extension/options/main.tsx`
  - React entry point for dashboard, editor, and settings UI.
  - Hash-based routing (`#/`, `#/edit/:id`, `#/settings`, `#/favorites`, `#/recent`, `#/collection/:id`, `#/tag/:slug`, `#/marketplace`, `#/docs`).
- `src/extension/options/constants.ts` – View types, hash routes, path segments, section IDs.
- `src/extension/components/`
  - `shared/` – Logo, ThemeToggle.
  - `popup/` – PopupHeader, TemplateSelector, VariableForm, LivePromptPreview, InjectActions, SuccessToast, ProTip.
  - `dashboard/` – Sidebar, TemplateGrid, TemplateCard, SearchBar, DashboardHeader, SettingsView, MarketplaceView, HelpDocsView, CommunityTemplateCard.
  - `editor/` – TemplateEditorView, TemplateTextarea, VariableConfigPanel, EditorPreview, EditorHeader, EditorToolbar, AutoSaveIndicator.

**Shared libraries**

- `src/lib/types.ts` – Core types (Template, VariableConfig, TagRecord, TemplateVersion, TemplateStore, CommunityTemplate).
- `src/lib/constants.ts` – App-wide constants (LIBRARY_VIEW, EDITOR_LAYOUT, THEME).
- `src/lib/templateParser.ts` – `parseVariables()`, `highlightVariables()`.
- `src/lib/promptGenerator.ts` – `generatePrompt()`, `generateMultiplePrompts()`.
- `src/lib/conditionals.ts` – `findConditionalTokens()`, `validateConditionalSyntax()`.
- `src/lib/systemVariables.ts` – Auto-resolve `{{current_date}}`, `{{timezone}}`, etc.
- `src/lib/globalUserVariables.ts` – User-defined global variables from Settings.
- `src/lib/settings.ts` – `getSettings()`, `saveSettings()`, AppSettings type.
- `src/lib/templateIO.ts` – `exportTemplateAsJSON()`, `exportTemplatesAsJSON()`, `importTemplatesFromJSON()`.
- `src/lib/useTemplateStore.ts` – React hook for template CRUD, tag management, version history.
- `src/lib/useKeyboardShortcuts.ts` – Keyboard shortcut hook (Cmd/Ctrl+S, N, K, Escape).
- `src/lib/sampleData.ts` – Sample templates and tags for first-time users.
- `src/lib/localeOptions.ts` – Locale mapping and resolution.
- `src/lib/utils.ts` – `cn()` utility (clsx + tailwind-merge).
- `src/lib/storage/types.ts` – `StorageProvider` interface.
- `src/lib/storage/localStorageProvider.ts` – `chrome.storage.local` + `window.localStorage` fallback.
- `src/lib/storage/googleDriveStorageProvider.ts` – Stub (throws "not implemented").
- `src/lib/storage/index.ts` – Provider factory (`getStorageProvider()`).

**UI primitives**

- `src/components/ui/` – shadcn/ui components (button, input, card, select, badge, dialog, switch, combobox, slider, tooltip, etc.).
- `src/components/theme-provider.tsx` – Theme context (dark/light/system).

**Tests**

- `src/__tests__/setup.ts` – Vitest setup (jest-dom matchers, i18n init, matchMedia mock).
- `src/lib/__tests__/` – Unit tests for templateParser, promptGenerator, conditionals, utils, systemVariables, globalUserVariables, settings, templateIO, localeOptions, useKeyboardShortcuts.
- `src/components/__tests__/` – ThemeProvider integration tests.
- `src/extension/components/__tests__/` – EditorPreview, TemplateCard, VariableForm integration tests.
- `src/extension/options/__tests__/` – Constants tests.
- `e2e/` – Playwright E2E tests (dashboard, editor, popup).

---

### 3.4 Data Model (Extension)

The extension's template model is designed to be compatible with both:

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

#### 3.4.2 Tag Registry

Tags are managed as a global registry. Templates reference tags by ID.

```ts
interface TagRecord {
  id: string;
  name: string;
  createdAt: string;
}
```

#### 3.4.3 Template (Extension)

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

  tagIds: string[];        // References to TagRecord.id
  category?: string;

  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}
```

#### 3.4.4 Template Versions

Each template maintains a version history (last 20 versions). A version is captured whenever the template text or name changes on save.

```ts
interface TemplateVersion {
  id: string;
  templateId: string;
  name: string;
  template: string;
  variables: VariableConfig[];
  tagIds: string[];
  savedAt: string;
}
```

#### 3.4.5 Storage Shape

All templates, tags, and versions are stored under a single key in extension storage:

```ts
interface TemplateStore {
  templates: Template[];
  tags?: TagRecord[];
  versions?: Record<string, TemplateVersion[]>;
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

- Uses a regex for `{{variable}}` patterns.
- Returns **unique** variable keys in order of first appearance.
- Also extracts variables from conditional syntax: `{{#if var}}`, `{{else if var}}`.
- `TemplateEditorView` uses this on each change to auto-sync the variable list.

#### 3.5.2 Conditional Syntax

Templates support basic conditional blocks:

```text
{{#if topic}}
  Content about {{topic}}.
{{else if fallback}}
  Fallback content.
{{else}}
  Default content.
{{/if}}
```

`conditionals.ts` provides:
- `findConditionalTokens()` – tokenizes conditional blocks.
- `validateConditionalSyntax()` – validates if/else/else-if chains (no nested if, no duplicate else, balanced blocks).

#### 3.5.3 Prompt Generation

`promptGenerator.ts` exposes:

```ts
function generatePrompt(
  template: string,
  variables: VariableConfig[],
  values: Record<string, unknown>,
  options?: GeneratePromptOptions
): string;
```

Resolution order for each `{{key}}` placeholder:
1. User-provided value from `values[key]`.
2. `VariableConfig.defaultValue` if defined.
3. Global user variables from settings (`{{default_tone}}`, `{{brand_voice}}`, etc.).
4. System variables (`{{current_date}}`, `{{current_year}}`, `{{timezone}}`, `{{device}}`, `{{platform}}`).
5. Empty string as last resort.

Conditional blocks (`{{#if}}...{{else}}...{{/if}}`) are resolved before placeholder substitution.

#### 3.5.4 Multi-Prompt Generation

```ts
function generateMultiplePrompts(
  template: string,
  variables: VariableConfig[],
  values: Record<string, unknown>,
  options?: GeneratePromptOptions
): MultiPromptResult[];
```

Generates one prompt per option for each `select` variable with multiple options. Used for batch prompt generation in the editor preview.

---

### 3.6 Storage Abstraction (Local + Google Drive)

#### 3.6.1 Storage Provider Interface

```ts
interface StorageProvider {
  getTemplates(): Promise<TemplateStore>;
  saveTemplates(store: TemplateStore): Promise<void>;
}
```

#### 3.6.2 Local Storage Provider (Production)

`localStorageProvider.ts`:

- Implements `StorageProvider` using `chrome.storage.local`.
- Falls back to `window.localStorage` for development mode (Vite dev server).
- This is the **active provider** for the current release.

#### 3.6.3 Google Drive Storage Provider (Future)

`googleDriveStorageProvider.ts` (stub):

- Implements the same `StorageProvider` interface.
- Currently throws "not implemented".
- Will use Google OAuth and Drive API for cross-device template sync.
- The storage factory in `storage/index.ts` can switch providers via configuration.

---

### 3.7 Settings

App settings are persisted separately from templates (`curlyprompt.settings` key):

```ts
interface AppSettings {
  libraryView: LibraryView;           // "grid" | "list"
  browserLocalStorageEnabled: boolean;
  anonymousAnalytics: boolean;
  googleDriveConnected: boolean;
  userLocale: string | undefined;     // BCP 47 locale or undefined (auto-detect)
  globalUserVariables: GlobalUserVariables;  // Record<string, string>
  theme: Theme;                       // "dark" | "light" | "system"
  editorLayout: EditorLayout;         // "vertical" | "horizontal"
}
```

Settings are validated on read and write (invalid theme/layout values reset to defaults). Popup and dashboard stay in sync via `chrome.storage.onChanged` listener.

---

### 3.8 Import/Export

- **Single template export**: JSON file with the template, referenced tags, and optional global user variables.
- **Global export**: All templates, tags, and global user variables as JSON.
- **Import**: Reads JSON, assigns new UUIDs to imported templates, merges imported tags with existing (by ID first, then by name), returns any new tags and optional global user variables for the caller to merge.

---

### 3.9 Core User Flows (Extension)

#### 3.9.1 Template Creation & Editing

1. User opens the dashboard (full-page tab).
2. Clicks "Create New Template" or edits an existing one.
3. In the editor view:
   - Writes or edits the template text in a syntax-highlighted textarea.
   - `parseVariables` runs on each change; variable list updates automatically.
   - Can insert variables and if/else blocks via the toolbar.
4. Configures variables in `VariableConfigPanel` (type, label, default, options, tags).
5. Saves via Cmd/Ctrl+S or Save button. Previous version is captured in history.

#### 3.9.2 Prompt Filling & Preview

1. User selects a template from the side panel selector (searchable combobox).
2. Variable form renders fields based on `variables` config.
3. As user types, `generatePrompt` produces the final text.
4. Live preview displays the result in real time.

#### 3.9.3 Injecting into AI Websites

1. User clicks the inject button in the side panel.
2. Button label is contextual: "Inject into ChatGPT/Claude/Gemini" based on the active tab.
3. Side panel sends `INJECT_PROMPT` message to background worker.
4. Background worker:
   - Queries the active tab.
   - Guards against restricted URLs (chrome://, edge://).
   - Uses `chrome.scripting.executeScript` to post the prompt via `window.postMessage`.
5. Content script (registered on ChatGPT, Claude, Gemini domains):
   - Detects platform by hostname.
   - Finds the input element (contenteditable div or textarea).
   - Sets the prompt text and dispatches an input event.
6. If the site is unsupported, the side panel shows "Copy Prompt to Clipboard" instead.

---

### 3.10 Manifest & Permissions

The extension's `manifest.json` (MV3) requests:

- `"permissions"`:
  - `"storage"` – for `chrome.storage.local`.
  - `"activeTab"` – to access the current tab for injection.
  - `"scripting"` – to inject scripts into AI sites.
  - `"sidePanel"` – for side panel UI.
  - `"tabs"` – for tab URL detection.
- `"host_permissions"`:
  - `"https://chat.openai.com/*"`
  - `"https://chatgpt.com/*"`
  - `"https://claude.ai/*"`
  - `"https://gemini.google.com/*"`

When Google Drive integration is implemented, additional OAuth-related permissions and scopes will be added.
