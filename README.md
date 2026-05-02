# CurlyPrompt

CurlyPrompt is a **prompt template builder and injector** for AI tools, packaged as a Chrome extension (MV3). Author prompts once using **`{{variable}}` placeholders**, then reuse them via a structured UI that renders variables as form fields and generates the final prompt dynamically.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **UI Framework** | React 19 + TypeScript |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`) |
| **Component Primitives** | Radix UI (via shadcn/ui pattern) |
| **Component Utilities** | `class-variance-authority`, `clsx`, `tailwind-merge` |
| **Icons** | `lucide-react` |
| **i18n** | `i18next` + `react-i18next` (10 languages, lazy-loaded) |
| **Auth** | Google OAuth2 via `chrome.identity` |
| **Cloud Sync** | Google Drive REST API (`drive.file` scope) |
| **Build** | Vite 7 + SWC (`@vitejs/plugin-react-swc`) |
| **Bundle Analysis** | `rollup-plugin-visualizer` |
| **Extension** | Chrome Manifest V3 |
| **Formatting** | Prettier + `prettier-plugin-tailwindcss` |
| **Unit/Integration Tests** | Vitest + React Testing Library + jsdom |
| **E2E Tests** | Playwright (Chromium) |
| **Landing Page** | Static HTML + Tailwind CDN + GSAP (in `www/`) |

---

## Project Structure

```
CurlyPrompt/
├── extension/                  # Chrome extension bundle
│   ├── manifest.json           # MV3 manifest (side panel, content scripts)
│   ├── icons/                  # Extension icons (16/32/48/128 px)
│   ├── favicon.ico             # Favicon for extension pages
│   ├── index.html              # Dashboard/editor entry (full-page tab)
│   ├── popup.html              # Side panel/popup entry
│   ├── popup.css               # Side panel-specific styles
│   └── dist/                   # Vite build output (gitignored)
├── src/
│   ├── index.css               # Tailwind v4 config (@theme, @variant, @layer)
│   ├── i18n.ts                 # i18next setup (EN bundled; 9 locales lazy-loaded)
│   ├── locales/                # Translation JSON files (en, ja, zh, hi, ru, ko, de, es, pt, id)
│   ├── components/
│   │   ├── ui/                 # shadcn/ui base components (button, input, card, etc.)
│   │   ├── theme-provider.tsx  # Theme context (light/dark/system)
│   │   └── __tests__/          # Component integration tests
│   ├── lib/
│   │   ├── types.ts            # Core types (Template, VariableConfig, TagRecord, etc.)
│   │   ├── constants.ts        # App-wide constants (LIBRARY_VIEW, EDITOR_LAYOUT, THEME)
│   │   ├── templateParser.ts   # Parses {{variable}} placeholders
│   │   ├── promptGenerator.ts  # Expands templates + multi-prompt generation
│   │   ├── conditionals.ts     # {{#if}}..{{else}}..{{/if}} syntax
│   │   ├── systemVariables.ts  # Auto-resolve {{current_date}}, {{timezone}}, etc.
│   │   ├── globalUserVariables.ts # User-defined global variables from Settings
│   │   ├── settings.ts         # App settings (getSettings / saveSettings)
│   │   ├── templateIO.ts       # Import/export templates as JSON
│   │   ├── useTemplateStore.ts # React hook for template CRUD + tags + versions
│   │   ├── useKeyboardShortcuts.ts # Keyboard shortcut hook
│   │   ├── localeOptions.ts    # Locale mapping and resolution
│   │   ├── utils.ts            # cn() utility (clsx + tailwind-merge)
│   │   ├── sampleData.ts       # Sample template data for first-time users
│   │   ├── auth/               # Google OAuth (googleAuth.ts, googleDrive.ts, useAuth.ts)
│   │   ├── storage/            # Storage abstraction (local + Google Drive)
│   │   └── __tests__/          # Unit tests
│   └── extension/
│       ├── background.ts       # MV3 service worker
│       ├── content-script.ts   # Content script (ChatGPT, Claude, Gemini)
│       ├── version.ts          # Extension version from manifest
│       ├── popup/main.tsx      # Side panel UI entry
│       ├── options/
│       │   ├── main.tsx        # Dashboard/editor/settings UI entry
│       │   └── constants.ts    # View types, hash routes, path segments
│       └── components/
│           ├── shared/         # Logo, ThemeToggle
│           ├── popup/          # PopupHeader, TemplateSelector, VariableForm, etc.
│           ├── dashboard/      # Sidebar, TemplateGrid, TemplateCard, SearchBar, etc.
│           ├── editor/         # TemplateEditorView, EditorPreview, VariableConfigPanel, etc.
│           └── __tests__/      # Integration tests
├── e2e/                        # Playwright e2e tests
├── www/                        # Static landing page (deployable to Netlify/GitHub Pages)
├── docs/                       # Product requirements and architecture docs
├── vite.config.ts              # Vite build config (multi-entry)
├── vitest.config.ts            # Vitest config (jsdom, coverage)
├── playwright.config.ts        # Playwright config
├── tailwind.config.cjs         # Tailwind v4 config (darkMode: "selector")
├── postcss.config.cjs          # PostCSS (Tailwind + Autoprefixer)
├── tsconfig.json               # TypeScript config (strict, path alias @/*)
└── .prettierrc                 # Prettier config
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- npm

### Install

```bash
npm install
```

### Development (UI hot-reload)

```bash
npm run dev
```

Open in browser:
- `http://localhost:5173/extension/index.html` -- Dashboard & Editor
- `http://localhost:5173/extension/popup.html` -- Side panel / Popup

### Build and Load in Chrome

1. Build extension assets:

```bash
npm run build:ext
```

This runs `vite build` (output into `extension/dist/`) and copies generated assets into `extension/assets/`.

2. Load the extension in Chrome:
   1. Open `chrome://extensions`
   2. Enable **Developer mode** (top-right toggle)
   3. Click **Load unpacked**
   4. Select the `extension/` directory (the one containing `manifest.json`)

3. After making code changes, run `npm run build:ext` again and click **Reload** on the CurlyPrompt card in `chrome://extensions`.

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build extension to `extension/dist/` |
| `npm run build:ext` | Build + copy assets for Chrome loading |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run test` | Run unit + integration tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run unit tests with V8 coverage; report in `coverage/` (text, HTML, lcov) |
| `npm run test:e2e` | Run Playwright e2e tests (starts dev server if needed) |
| `npm run test:e2e:coverage` | Run e2e with code coverage; report in `coverage-e2e/` |
| `npm run test:all` | Run all tests (Vitest + Playwright) |
| `npm run analyze` | Build with bundle size treemap report |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting without writing |

---

## Extension Architecture

- **Side Panel** (`popup.html`): Overlay triggered by clicking the extension icon. Select a template, fill variables, preview and inject the prompt.
- **Dashboard** (`index.html`): Full-page tab with sidebar navigation, template library, collections, favorites, recent, tags, drag-and-drop organization, and search.
- **Editor**: Template editing with `{{variable}}` syntax highlighting, variable config panel, live preview, multi-prompt generation for select variables with multiple options.
- **Settings**: General (theme, layout, localization, global user variables), Sync & Storage (Google Drive), Privacy & Data (analytics, export, clear data).
- **Background** (`background.ts`): Service worker handling `OPEN_DASHBOARD`, `OPEN_SETTINGS`, and `INJECT_PROMPT` messages. Opens side panel on icon click.
- **Content Script** (`content-script.ts`): Single content script for ChatGPT, Claude, and Gemini (contenteditable/textarea). Detects platform by hostname.

### Placeholder Syntax

```text
Write a {{platform}} post about {{topic}} for {{audience}} in {{location}}.
```

Variables are auto-detected, rendered as form fields, and support types: text, textarea, select, number, boolean.

### Conditional Syntax

```text
{{#if topic}}
  Write about {{topic}}.
{{else}}
  Write about a general topic.
{{/if}}
```

Supports `{{#if var}}`, `{{else if var}}`, `{{else}}`, `{{/if}}`. Conditions evaluate variable truthiness.

### System Variables

Auto-resolve without user input: `{{current_date}}`, `{{current_day}}`, `{{current_month}}`, `{{current_year}}`, `{{timezone}}`, `{{device}}`, `{{platform}}`.

### Global User Variables

Defined once in Settings, available in all templates: `{{default_tone}}`, `{{brand_voice}}`, `{{company_name}}`, or any custom key.

### Launch Behavior

- Clicking the extension icon opens the **side panel** (`sidePanel.setPanelBehavior` in background).
- The side panel's "Templates" button sends an `OPEN_DASHBOARD` message to the background worker, which opens the full-page dashboard in a new tab.

### Injection

- Background worker receives `INJECT_PROMPT` messages and uses `chrome.scripting.executeScript` to post the prompt into the active tab.
- Content script (`content-script.ts`) listens for `window.postMessage` events and writes the prompt into the active AI site's input (ChatGPT, Claude, Gemini).
- Inject button label is contextual by site: "Inject into ChatGPT/Claude/Gemini". Unsupported sites show "Copy Prompt to Clipboard".

### Storage Providers

- **`LocalStorageProvider`**: Production-ready, wraps `chrome.storage.local` (falls back to `window.localStorage` in dev). Template CRUD, tags, versions.
- **`GoogleDriveStorageProvider`**: Reads/writes a `templates.json` file inside a `CurlyPrompt` folder on the user's Google Drive (uses `drive.file` scope).
- Storage abstraction in `src/lib/storage/` with a common `StorageProvider` interface so providers are swappable.

### Authentication

- Google Sign-In via `chrome.identity.getAuthToken` (OAuth2 with `drive.file`, `userinfo.email`, `userinfo.profile` scopes).
- Auth state managed by `useAuth` hook; user info persisted in `chrome.storage.local`.
- Sign-out clears local token without revoking on Google's side for instant re-authentication.

---

## Current Release

### Implemented

- [x] Chrome extension MV3 scaffold (manifest, background worker, content script)
- [x] **Side panel** UI (extension opens in side panel; responsive layout)
- [x] Template editor with `{{variable}}` placeholder syntax and auto-detection
- [x] Variable config panel (type, label, default value, options); select variables use dropdown
- [x] Live preview of generated prompt
- [x] Multi-prompt generation for select variables with multiple options
- [x] Side panel with **searchable template combobox**, variable form, and inject/copy actions
- [x] **Contextual inject button** by site (ChatGPT / Claude / Gemini label + icon); unsupported sites show "Copy Prompt to Clipboard"
- [x] Full-page dashboard with sidebar, template grid, search, and collections
- [x] Drag-and-drop templates into collections
- [x] Delete templates from cards
- [x] Resizable preview panel
- [x] Light/dark theme with system detection
- [x] **Editor layout toggle** (vertical/horizontal)
- [x] shadcn/ui component library (Button, Input, Card, Select, Badge, Dialog, Switch, Combobox, etc.)
- [x] **Single content script** for ChatGPT, Claude, Gemini (contenteditable/textarea); chrome:// URL guard in background
- [x] **Settings page** (General, Sync & Storage, Privacy & Data); Save Settings; toast + redirect; Browser Local Storage warning; Google Drive Connect UI
- [x] **Conditional syntax**: `{{#if var}}`, `{{else}}`, `{{else if var}}`, `{{/if}}` with validation
- [x] **System variables**: `{{current_date}}`, `{{current_year}}`, `{{timezone}}`, `{{device}}`, `{{platform}}`
- [x] **Global user variables**: Defined in Settings, available in all templates
- [x] **Options constants** (View, HASH, PATH, SECTION in `src/extension/options/constants.ts`); EDITOR_LAYOUT and THEME in `src/lib/constants.ts`
- [x] `LocalStorageProvider` with `chrome.storage.local` + `window.localStorage` fallback
- [x] Wire real template persistence (chrome.storage.local + localStorage fallback)
- [x] Template version history (last 20 per template, restore from editor)
- [x] Template import/export (single template JSON + global export)
- [x] **Tags** with global tag registry and tag-based filtering
- [x] Keyboard shortcuts (Cmd/Ctrl+S save, Cmd/Ctrl+N new, Cmd/Ctrl+K search, Escape cancel)
- [x] Extension settings (dashboard view; open via side panel Settings icon)
- [x] **Internationalization** (10 languages: EN, JA, ZH, HI, RU, KO, DE, ES, PT, ID; lazy-loaded)
- [x] **Google Sign-In** via Chrome Identity API with OAuth2
- [x] **Google Drive sync** (templates saved to `CurlyPrompt/templates.json` on user's Drive)
- [x] **Bundle size optimization** (lazy-loaded locales, code splitting, bundle analyzer)
- [x] Prettier + Tailwind plugin for code formatting
- [x] Unit tests (templateParser, promptGenerator, conditionals, utils, systemVariables, globalUserVariables, settings, templateIO, localeOptions, useKeyboardShortcuts)
- [x] Integration tests (ThemeProvider, TemplateCard, EditorPreview, VariableForm)
- [x] E2E tests with Playwright (dashboard, editor, popup flows)
- [x] Favicon and extension icons
- [x] Static landing page (`www/`)

### Not Integrated in This Release

- [ ] **Marketplace**: UI placeholder exists in the dashboard sidebar; not connected to any backend. Will require the web platform (`curlyprompt.app`) and backend API.

### Future Work
- [ ] Public prompt library web platform (`curlyprompt.app`)
- [ ] Template sharing, search, categories, marketplace backend
- [ ] Creator profiles and follower relationships
- [ ] Paid/premium template packs
- [ ] Team workspaces and access control
- [ ] AI-assisted prompt generation

---

## Theming

Light and dark modes via `darkMode: "selector"`. Theme state managed by `ThemeProvider` context. CSS variables defined in `src/index.css` under `@theme` and `@layer base`.

---

## Landing Page

The `www/` folder contains a standalone static landing page. Deploy to Netlify or GitHub Pages:

- **Netlify**: Connect repo, set publish directory to `www`, leave build command empty.
- **GitHub Pages**: Use `git subtree push --prefix www origin gh-pages` or a GitHub Actions workflow.

---

## Docs

- `docs/01-product-requirements.md` -- Product requirements
- `docs/02-platform-and-future-vision.md` -- Platform vision (curlyprompt.app)
- `docs/03-extension-architecture-and-data-model.md` -- Architecture and data model

---

MIT License - see [LICENSE](LICENSE) for details.
