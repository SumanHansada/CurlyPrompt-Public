## 2. Prompt Library Platform & Future Vision

This document summarizes the CurlyPrompt Prompt Library Platform vision and how it influences the extension design.

### 2.1 Big Picture

CurlyPrompt is intended to become:

> The structured prompt layer for AI tools — a "GitHub for prompts".

Users should be able to:

- Search prompts.
- Browse categories.
- Save favorites.
- Share templates.
- Import templates into the extension.
- Eventually follow creators and use paid prompt packs.

Base64 URLs alone are not sufficient; a **central collection system** is required.

### 2.2 Three-Layer Architecture

The overall system has three main layers:

1. **Chrome Extension (Builder + Injector)**
   - Prompt template creation and editing.
   - Variable configuration and prompt generation.
   - Injecting prompts into AI tools.
   - Local favorite viewing and quick usage.
2. **Web Platform (`curlyprompt.app`)**
   - Public, searchable library of prompts.
   - Browsing by category, tags, popularity, recency.
   - Prompt detail pages with "Use in Extension".
3. **Backend + Database**
   - Stores public prompts and associated metadata.
   - Powers search, discovery, and later marketplace features.

### 2.3 Web Platform Role

The web platform acts as a **discovery and library hub**:

- Search by keywords (e.g., "LinkedIn", "startup pitch").
- Filter by:
  - Category
  - Tags
  - Popularity
  - Newest
- View template details:
  - Name, description, variables, tags, category, author, stats.
- Use button: **"Use in Extension"**.

### 2.4 Backend Data Model (Searchable Prompts)

Canonical backend prompt record:

```json
{
  "_id": "abc123",
  "name": "LinkedIn Post Generator",
  "description": "Generate structured LinkedIn posts",
  "template": "Write a {{tone}} LinkedIn post about {{topic}}",
  "variables": [...],
  "tags": ["linkedin", "marketing"],
  "category": "Social Media",
  "createdBy": "userId",
  "isPublic": true,
  "downloads": 234,
  "likes": 54,
  "createdAt": "timestamp"
}
```

The extension's local `Template` model is deliberately designed to be a **superset-compatible subset** of this schema (see `03-extension-data-model.md`).

### 2.5 Search Architecture

**MVP options:**

- Use native database search capabilities:
  - MongoDB text indexes, or
  - Supabase Postgres full-text search.

**Scale options:**

- Move search to a dedicated engine:
  - Meilisearch
  - Typesense
  - Elasticsearch

The extension will not talk directly to search infra; it will only call a stable web API, so the underlying search implementation can change without impacting the extension.

### 2.6 Sharing & Import Flows

#### 2.6.1 Public Prompt Pages

When a user shares a template publicly, the backend:

1. Saves the template to the database.
2. Generates a public URL:

   ```text
   https://curlyprompt.app/p/abc123
   ```

3. Serves a detail page showing:
   - Prompt preview.
   - Variables and descriptions.
   - Tags, category, author, stats.
   - **"Use in Extension"** button.

#### 2.6.2 Extension Import Mechanisms (Future)

Two potential strategies:

1. **Deep link protocol**
   - Custom handler like:

     ```text
     curlyprompt://import/abc123
     ```

   - OS routes this to the Chrome extension.
   - Extension calls backend API (`GET /api/prompts/:id`), then:
     - Stores prompt locally with `remoteId="abc123"`.
     - Marks `source="remote"`.

2. **Web ↔ Extension messaging**
   - A small content script injected into `curlyprompt.app` listens for `window.postMessage` or direct `chrome.runtime.sendMessage`.
   - When user clicks "Use in Extension", the page sends:

     ```ts
     { action: "importTemplate", remoteId: "abc123" }
     ```

   - Extension background script receives this, calls backend API, and saves the template locally.

For the MVP, only **local JSON/Base64 sharing** is implemented, but the extension data model and storage abstractions are designed to support these flows later.

### 2.7 Strategic Roadmap

**Phase 1 – Personal + Public Hybrid**

- Users build and manage personal templates in the extension.
- Users can publish templates to the public web library.
- Public, searchable prompt library on `curlyprompt.app`.
- No monetization; focus on growth and usage.

**Phase 2 – Creator Profiles**

- Public creator profiles and follower relationships.
- Curated prompt collections.
- The extension surfaces creator collections and favorites.

**Phase 3 – Marketplace & Teams**

- Paid/premium template packs.
- Team workspaces and access control.
- AI-assisted prompt generation.

### 2.8 Tech Stack Direction (Web Platform)

**Frontend**

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui components

**Backend**

- Supabase (Postgres + Auth) for fastest path, or
- Custom Node.js backend with MongoDB for more control.

**Search**

- Start with DB full-text search.
- Add Meilisearch/Typesense/Elasticsearch when needed.

