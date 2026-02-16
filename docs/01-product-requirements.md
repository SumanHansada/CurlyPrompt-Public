## 1. Product Requirements (Chrome Extension MVP)

This document summarizes the key requirements from the Prompt Template Builder PRD for the Chrome extension (`CurlyPrompt`).

### 1.1 Objective

Build a Chrome extension that lets users:

- Create structured prompt templates with dynamic `{{variable}}` placeholders.
- Auto-detect placeholders and turn them into configurable form fields.
- Generate final prompts dynamically from user inputs.
- Save and manage templates.
- Inject generated prompts into AI websites (starting with ChatGPT) or copy to clipboard.

### 1.2 Core Concept

- A prompt template is a text string containing placeholders, e.g.:

  ```text
  Write a {{platform}} post about {{topic}} for {{audience}} in {{location}}.
  ```

- Placeholder syntax: `{{variable_name}}`.
- Placeholders are:
  - Auto-detected from the template.
  - Mapped to form inputs in the UI.
  - Configurable per variable.
  - Used to generate the final prompt via string substitution.

### 1.3 Target Users

- AI power users
- Content creators
- Developers
- Product managers
- Prompt engineers
- Internal enterprise teams

### 1.4 Functional Requirements (Extension MVP)

#### Template Creation

- Create a new template.
- Edit prompt text in a textarea.
- Use `{{variable}}` syntax.
- See detected variables in real time as the template changes.

Variable detection:

- Extract variables using a regex on `{{variable}}` patterns.
- Ensure only **unique** variable keys are stored.
- Auto-sync variable list on every template edit.

#### Variable Configuration

Each detected variable has:

- `key`
- `label`
- `type`: `text`, `textarea`, `select`, `number`, `boolean`
- `required`: boolean
- `defaultValue`
- `options` (for `select`)
- `description`

#### Prompt Generation

- Replace each `{{variable}}` in the template with:
  - The user-provided value from the form, or
  - `defaultValue` if provided and user left it blank, or
  - An empty string if neither is present.

#### Template Storage

- **MVP storage**: persist templates inside the extension.
- Initial implementation will use `chrome.storage.local`, but the design must allow swapping to **Google Account + Google Drive** as the backing store in the future.

#### Template Management

Users can:

- Create templates.
- Edit existing templates.
- Delete templates.
- Duplicate a template.
- Mark templates as favorite.
- Search templates.
- Tag templates.

#### Sharing

Modes:

- JSON export of a template.
- Base64 encoded URL representation of a template.
- (Future) Public template ID backed by the CurlyPrompt web platform.

#### AI Website Integration

- Detect the active tab and site.
- Inject generated prompt into supported AI sites.
- If injection is not supported, copy to clipboard.

MVP supported sites:

- ChatGPT
- Claude
- Gemini

### 1.5 Extension Architecture (From PRD)

High-level MV3 extension structure:

- `manifest.json`
- `background` service worker
- `contentScript`(s)
- `popup.html` + popup JS bundle
- `options.html` + options JS bundle
- Storage helpers

Concrete file layout is defined in `02-extension-architecture.md`.

### 1.6 UX Requirements

- Clean, minimal UI.
- Dark mode support.
- Auto-save drafts while editing templates.
- Real-time preview of the generated prompt.
- Fast perceived load time for popup (< 200 ms target).

### 1.7 MVP Scope

**Must-have:**

- Template creation.
- Variable auto-detection.
- Dynamic form rendering.
- Prompt generation.
- Local storage of templates (with an upgrade path to Google Drive).
- Insert into ChatGPT.

**Post-MVP (implemented since initial PRD):**

- Conditional logic inside templates (`{{#if}}`, `{{else}}`, `{{else if}}`, `{{/if}}`).
- System variables (`{{current_date}}`, `{{current_year}}`, `{{timezone}}`, `{{device}}`, `{{platform}}`).
- Global user variables defined in Settings (`{{default_tone}}`, `{{brand_voice}}`, etc.).
- Template version history (last 20 per template, restore from editor).
- Template import/export (single + global JSON).
- Tags with global tag registry and tag-based filtering.
- Multi-prompt generation for select variables with multiple options.
- Settings page (General, Sync & Storage, Privacy & Data).
- Internationalization (10 languages).
- Keyboard shortcuts (Cmd/Ctrl+S save, Cmd/Ctrl+N new, Cmd/Ctrl+K search, Escape cancel).
- Side panel UI (extension opens in side panel instead of popup).
- Content script supports ChatGPT, Claude, and Gemini (single entry; URL detection).

**Out of scope for current release:**

- Cloud sync / team workspaces.
- Public marketplace (UI present but not connected to backend).
- Google Drive storage provider (stub only; planned for next release).
- Collaboration.

