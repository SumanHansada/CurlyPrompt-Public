# CurlyPrompt — Architecture Overview

## System Overview

![System Overview](docs/architecture/system-overview.svg)

## Template Lifecycle — Data Flow

![Data Flow](docs/architecture/data-flow.svg)

## Component Architecture

![Component Tree](docs/architecture/component-tree.svg)

---

## Entry Points (Vite Multi-Entry)

| Entry | Source | Output | Role |
|---|---|---|---|
| **Popup** | `extension/popup.html` | `popup.js` | Side panel for quick template use and injection |
| **Dashboard** | `extension/index.html` | `index.js` | Full editor, library, collections, settings |
| **Background** | `src/extension/background.ts` | `background.js` | Message routing, tab management |
| **Content Script** | `src/extension/content-script.ts` | `content-script.js` | Injects prompts into AI tool input fields |

## Message Protocol

| Message | From | To | Action |
|---|---|---|---|
| `INJECT_PROMPT` | Popup | Background → Content Script | Insert prompt into AI tool input |
| `OPEN_DASHBOARD` | Popup | Background | Open dashboard tab (with optional `?tour=true`) |
| `OPEN_SETTINGS` | Popup | Background | Open dashboard at `#/settings` |
| `PING` / `PONG` | Popup | Background | Health check |
| `INJECT_RESULT` | Content Script | Background | Success/failure feedback |

## Storage Architecture

| Key | Contents | Provider |
|---|---|---|
| `curlyprompt.templates` | Templates, tags, version history | `StorageProvider` (Local or Drive) |
| `curlyprompt.settings` | Theme, locale, editor layout, global vars, onboarding | Direct read/write |
| `curlyprompt.theme` | Theme persistence for ThemeProvider | localStorage |

**Providers:**
- **`LocalStorageProvider`** — `chrome.storage.local` (production), `window.localStorage` (dev fallback). `unlimitedStorage` permission enabled.
- **`GoogleDriveStorageProvider`** — OAuth2 + Drive API. Stores templates as a JSON file in a dedicated folder.

## Supported AI Platforms

| Platform | URL Pattern | Input Selector |
|---|---|---|
| ChatGPT | `chatgpt.com`, `chat.openai.com` | `div[contenteditable]` |
| Claude | `claude.ai` | `div.ProseMirror[contenteditable]` |
| Gemini | `gemini.google.com` | `div[contenteditable]` |

## Directory Structure

```
CurlyPrompt/
├── extension/                  # Extension shell
│   ├── manifest.json           # MV3 manifest
│   ├── popup.html              # Side panel entry
│   ├── index.html              # Dashboard entry
│   └── dist/                   # Build output
├── src/
│   ├── extension/
│   │   ├── background.ts       # Service worker
│   │   ├── content-script.ts   # AI site injector
│   │   ├── popup/main.tsx      # Popup React root
│   │   ├── options/main.tsx    # Dashboard React root
│   │   └── components/
│   │       ├── popup/          # PopupHeader, TemplateSelector, VariableForm
│   │       ├── dashboard/      # Sidebar, TemplateGrid, Settings, HelpDocs
│   │       └── editor/         # TemplateEditorView, VarConfig, Preview
│   ├── components/
│   │   ├── ui/                 # Badge, Button, Dialog, Spinner, Switch, etc.
│   │   └── animate-ui/         # Animated Radix primitives
│   ├── hooks/                  # Tour hooks, controlled state
│   ├── lib/
│   │   ├── storage/            # StorageProvider, Local, GoogleDrive
│   │   ├── auth/               # Google OAuth + Drive API
│   │   ├── useTemplateStore.ts # Global template state
│   │   ├── promptGenerator.ts  # Variable resolution + conditionals
│   │   └── types.ts            # Template, VariableConfig, TemplateStore
│   └── locales/                # i18n: en, de, es, hi, id, ja, ko, pt, ru, zh
├── www/                        # Landing page (standalone, no build step)
├── e2e/                        # Playwright E2E tests
└── docs/architecture/          # Architecture diagrams (SVG)
```

## Technology Stack

| Layer | Technology |
|---|---|
| UI | React 19, Tailwind CSS 4, Radix UI, Animate UI, Lucide |
| State | `useTemplateStore` (React hooks), `next-themes` |
| i18n | i18next + react-i18next (10 languages) |
| Onboarding | Shepherd.js (popup + dashboard tours) |
| Build | Vite 7 (multi-entry) |
| Testing | Vitest + Testing Library + Playwright |
| Extension | Chrome MV3 (service worker, side panel, content scripts) |
| Cloud Sync | Google Drive API (OAuth2) |
