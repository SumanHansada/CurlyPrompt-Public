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
const ALLOWED_ORIGINS = new Set(["https://curlyprompt.com", "https://www.curlyprompt.com"]);
const MAX_NAME_LENGTH = 120;
const MAX_TEMPLATE_LENGTH = 20000;
const MAX_DESCRIPTION_LENGTH = 500;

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

interface SaveTemplatePayload {
  name?: string;
  template?: string;
  description?: string;
}

type WebMessage =
  | { source: typeof WEB_SOURCE; type: "PING" }
  | {
      source: typeof WEB_SOURCE;
      type: "SAVE_TEMPLATE";
      payload?: SaveTemplatePayload;
    };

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

function getSafeTargetOrigin(): string {
  const origin = window.location.origin;
  return ALLOWED_ORIGINS.has(origin) ? origin : "https://curlyprompt.com";
}

function post(data: Record<string, unknown>) {
  window.postMessage({ ...data, source: EXT_SOURCE }, getSafeTargetOrigin());
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

function isValidSavePayload(payload: unknown): payload is SaveTemplatePayload {
  if (!isObject(payload)) return false;
  const { name, template, description } = payload;

  if (name !== undefined && typeof name !== "string") return false;
  if (template !== undefined && typeof template !== "string") return false;
  if (description !== undefined && typeof description !== "string") return false;

  if (typeof name === "string" && name.trim().length > MAX_NAME_LENGTH) return false;
  if (typeof template === "string" && template.trim().length > MAX_TEMPLATE_LENGTH) return false;
  if (typeof description === "string" && description.trim().length > MAX_DESCRIPTION_LENGTH)
    return false;

  return true;
}

function parseWebMessage(data: unknown): WebMessage | null {
  if (!isObject(data)) return null;
  if (data.source !== WEB_SOURCE) return null;

  if (data.type === "PING") {
    return { source: WEB_SOURCE, type: "PING" };
  }

  if (data.type === "SAVE_TEMPLATE") {
    if (data.payload !== undefined && !isValidSavePayload(data.payload)) {
      return null;
    }
    return {
      source: WEB_SOURCE,
      type: "SAVE_TEMPLATE",
      payload: (data.payload as SaveTemplatePayload | undefined) ?? {},
    };
  }

  return null;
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

async function handleSaveTemplate(payload: SaveTemplatePayload) {
  const name = (payload.name ?? "").trim();
  const template = (payload.template ?? "").trim();
  const description = (payload.description ?? "").trim();

  if (
    !name ||
    !template ||
    name.length > MAX_NAME_LENGTH ||
    template.length > MAX_TEMPLATE_LENGTH ||
    description.length > MAX_DESCRIPTION_LENGTH
  ) {
    post({
      type: "SAVE_TEMPLATE_RESULT",
      ok: false,
      error: "Invalid template payload.",
    });
    return;
  }

  const now = new Date().toISOString();
  const newTemplate: Template = {
    id: crypto.randomUUID(),
    source: "local",
    name,
    description,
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
  if (!ALLOWED_ORIGINS.has(event.origin)) return;
  const data = parseWebMessage(event.data);
  if (!data) return;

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
