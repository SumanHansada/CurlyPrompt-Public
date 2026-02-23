/**
 * Bridge content script injected on curlyprompt.com.
 * Relays template data from the landing page into chrome.storage.local
 * so templates created on the website are available in the extension.
 *
 * Protocol (window.postMessage):
 *   Page → Bridge:  { source: "curlyprompt-web", type: "PING" | "SAVE_TEMPLATE", payload? }
 *   Bridge → Page:  { source: "curlyprompt-ext", type: "PONG" | "SAVE_TEMPLATE_RESULT", ... }
 */

const STORAGE_KEY = "curlyprompt.templates";
const EXT_SOURCE = "curlyprompt-ext";
const WEB_SOURCE = "curlyprompt-web";

interface VariableConfig {
  key: string;
  label: string;
  type: "text";
  required: boolean;
  defaultValue: string;
}

interface Template {
  id: string;
  source: "local";
  name: string;
  description: string;
  template: string;
  variables: VariableConfig[];
  tagIds: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TemplateStore {
  templates: Template[];
  tags?: unknown[];
  versions?: Record<string, unknown[]>;
}

function extractVariables(text: string): VariableConfig[] {
  const seen = new Set<string>();
  const vars: VariableConfig[] = [];
  const re = /\{\{(\w+)\}\}/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const key = match[1];
    if (seen.has(key)) continue;
    seen.add(key);
    vars.push({
      key,
      label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      type: "text",
      required: true,
      defaultValue: "",
    });
  }
  return vars;
}

function post(data: Record<string, unknown>) {
  window.postMessage({ ...data, source: EXT_SOURCE }, "*");
}

async function getStore(): Promise<TemplateStore> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (items) => {
      resolve((items[STORAGE_KEY] as TemplateStore | undefined) ?? { templates: [] });
    });
  });
}

async function saveStore(store: TemplateStore): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [STORAGE_KEY]: store }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      resolve();
    });
  });
}

async function handleSaveTemplate(payload: {
  name?: string;
  template?: string;
  description?: string;
}) {
  const name = (payload.name ?? "").trim();
  const template = (payload.template ?? "").trim();

  if (!name || !template) {
    post({
      type: "SAVE_TEMPLATE_RESULT",
      ok: false,
      error: "Name and template text are required.",
    });
    return;
  }

  const now = new Date().toISOString();
  const newTemplate: Template = {
    id: crypto.randomUUID(),
    source: "local",
    name,
    description: (payload.description ?? "").trim(),
    template,
    variables: extractVariables(template),
    tagIds: [],
    isFavorite: false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const store = await getStore();
    store.templates.push(newTemplate);
    await saveStore(store);
    post({ type: "SAVE_TEMPLATE_RESULT", ok: true, templateId: newTemplate.id });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save template";
    post({ type: "SAVE_TEMPLATE_RESULT", ok: false, error: msg });
  }
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data;
  if (!data || typeof data !== "object" || data.source !== WEB_SOURCE) return;

  if (data.type === "PING") {
    post({ type: "PONG" });
    return;
  }

  if (data.type === "SAVE_TEMPLATE") {
    handleSaveTemplate(data.payload ?? {});
    return;
  }
});

post({ type: "PONG" });
