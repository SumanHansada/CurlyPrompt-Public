# Cross-Browser Support Strategy

CurlyPrompt currently targets Chrome (MV3). This document outlines the strategy for expanding to Firefox, Edge, and Safari.

## Current State

- **Chrome**: Fully supported (MV3, side panel, `chrome.scripting`, `chrome.sidePanel`)
- **Edge**: Uses Chromium engine. Most Chrome MV3 APIs work with minimal changes.
- **Firefox**: Supports MV3 with differences (e.g., `browser.*` namespace, no `chrome.sidePanel`).
- **Safari**: WebKit-based. Requires Xcode tooling and Safari Web Extension conversion.

## Key API Differences

| Feature | Chrome | Firefox | Safari |
|---------|--------|---------|--------|
| Manifest | MV3 | MV3 (with `browser_specific_settings`) | MV3 (via Xcode conversion) |
| Side Panel | `chrome.sidePanel` | Not supported | Not supported |
| Scripting | `chrome.scripting.executeScript` | `browser.scripting.executeScript` | `browser.scripting.executeScript` |
| Storage | `chrome.storage.local` | `browser.storage.local` | `browser.storage.local` |
| Namespace | `chrome.*` | `browser.*` (Promise-based) | `browser.*` |

## Recommended Approach

### 1. Manifest Abstraction Layer

Create a build-time manifest generator that produces platform-specific `manifest.json` files from a shared base config:

```
extension/
  manifest.base.json     # Shared manifest fields
  manifest.chrome.json   # Chrome-specific overrides (sidePanel, etc.)
  manifest.firefox.json  # Firefox-specific (browser_specific_settings, sidebar_action)
  manifest.safari.json   # Safari-specific adjustments
```

Use a Vite plugin or build script to merge the base with platform-specific overrides.

### 2. Browser API Polyfill

Use [webextension-polyfill](https://github.com/nicedoc/webextension-polyfill) to normalize `chrome.*` / `browser.*` differences. This provides a Promise-based `browser.*` API across all platforms.

### 3. Side Panel Fallback

Firefox and Safari do not support `chrome.sidePanel`. Options:
- **Firefox**: Use `sidebar_action` API (similar concept, different manifest key and API).
- **Safari**: Fall back to a popup or a standalone tab/window.
- Feature-detect `chrome.sidePanel` at runtime and fall back gracefully.

### 4. Content Script Adjustments

Content script selectors for ChatGPT, Claude, and Gemini should work cross-browser since they target DOM elements. The `window.postMessage` approach is browser-agnostic. Test each platform's content security policies.

### 5. Build Pipeline

Add Vite build targets per browser:

```
npm run build:chrome
npm run build:firefox
npm run build:safari
```

Each target would:
1. Merge the appropriate manifest
2. Include/exclude browser-specific code via environment variables
3. Output to `extension/dist-{browser}/`

## Priority Order

1. **Edge** (lowest effort — Chromium-based, near-identical to Chrome)
2. **Firefox** (moderate effort — manifest differences, sidebar_action, browser.* namespace)
3. **Safari** (highest effort — Xcode tooling, WebKit quirks, limited extension API surface)

## Risks

- Safari's extension API surface is smaller; some features may not be possible.
- Firefox's sidebar_action has different UX constraints than Chrome's side panel.
- Maintaining three manifest variants increases build complexity.
- Each browser's extension store has different review processes and timelines.
