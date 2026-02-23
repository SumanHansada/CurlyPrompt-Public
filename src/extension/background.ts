// MV3 background service worker.
// - Clicking the extension icon opens the side panel (setPanelBehavior).
// - Clicking "Templates" in the side panel opens the full-page dashboard.
// - Handles messages from the UI to inject prompts into AI sites.

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

let sidePanelPort: chrome.runtime.Port | null = null;

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "side-panel") return;
  sidePanelPort = port;
  port.onDisconnect.addListener(() => {
    sidePanelPort = null;
  });
});

const STORAGE_KEY = "curlyprompt.templates";

function extractVariables(text: string) {
  const seen = new Set<string>();
  const vars: {
    key: string;
    label: string;
    type: "text";
    required: boolean;
    defaultValue: string;
  }[] = [];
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

const messageHandler = (
  message: unknown,
  sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void,
): boolean | void => {
  if (!message || typeof message !== "object") return;
  const msg = message as Record<string, unknown>;

  if (msg.type === "PING") {
    sendResponse({ ok: true, type: "PONG" });
    return;
  }

  if (msg.type === "OPEN_DASHBOARD") {
    const base = chrome.runtime.getURL("dist/extension/index.html");
    const url = msg.tour ? `${base}?tour=true` : base;
    chrome.tabs.create({ url });
    return;
  }

  if (msg.type === "OPEN_SETTINGS") {
    const url = chrome.runtime.getURL("dist/extension/index.html#/settings");
    chrome.tabs.create({ url });
    return;
  }

  if (msg.type === "INJECT_CLIPBOARD_PATCH") {
    const tabId = sender.tab?.id;
    if (!tabId) return;
    chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      func: () => {
        const c = navigator.clipboard;
        if (!c?.writeText) return;
        const origWriteText = c.writeText.bind(c);
        c.writeText = function (t: string) {
          window.postMessage({ source: "curlyprompt-clip", text: t }, "*");
          return origWriteText(t);
        };
        const origWrite = c.write.bind(c);
        c.write = function (items: ClipboardItem[] | Promise<ClipboardItem[]>) {
          Promise.resolve(items).then((arr) => {
            const first = (arr as ClipboardItem[] | undefined)?.[0];
            if (first?.getType) {
              first.getType("text/plain").then((b) => b.text()).then((text) => {
                window.postMessage({ source: "curlyprompt-clip", text }, "*");
              }).catch(() => {});
            }
          });
          return origWrite(items as Parameters<typeof origWrite>[0]);
        };
      },
    }).catch(() => {});
    return;
  }

  if (msg.type === "TOGGLE_SIDE_PANEL") {
    if (sidePanelPort) {
      sidePanelPort.postMessage({ type: "CLOSE" });
    } else {
      const tabId = sender.tab?.id;
      if (tabId) {
        chrome.sidePanel.open({ tabId }).catch(() => {});
      }
    }
    return;
  }

  if (msg.type === "INJECT_PROMPT") {
    const prompt = typeof msg.prompt === "string" ? msg.prompt : "";
    if (!prompt.trim()) {
      sendResponse({ ok: false, error: "Empty prompt" });
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      const tabId = tab?.id;
      const url = tab?.url;

      if (!tabId || !url) {
        sendResponse({ ok: false, error: "No active tab found" });
        return;
      }

      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        sendResponse({ ok: false, error: "Cannot inject into this page" });
        return;
      }

      try {
        chrome.scripting.executeScript(
          {
            target: { tabId },
            func: (p: string) => {
              window.postMessage({ source: "curlyprompt", type: "INJECT_PROMPT", prompt: p }, "*");
            },
            args: [prompt],
          },
          () => {
            if (chrome.runtime.lastError) {
              sendResponse({ ok: false, error: chrome.runtime.lastError.message });
            } else {
              sendResponse({ ok: true });
            }
          },
        );
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Injection failed";
        sendResponse({ ok: false, error: errorMsg });
      }
    });

    return true;
  }

  if (msg.type === "SAVE_TEMPLATE") {
    const name = typeof msg.name === "string" ? msg.name.trim() : "";
    const template = typeof msg.template === "string" ? msg.template.trim() : "";
    if (!name || !template) {
      sendResponse({ ok: false, error: "Name and template text are required." });
      return;
    }

    chrome.storage.local.get([STORAGE_KEY], (items) => {
      const store = (items[STORAGE_KEY] as { templates: unknown[] } | undefined) ?? {
        templates: [],
      };
      const now = new Date().toISOString();
      store.templates.push({
        id: crypto.randomUUID(),
        source: "local",
        name,
        description: "",
        template,
        variables: extractVariables(template),
        tagIds: [],
        isFavorite: false,
        createdAt: now,
        updatedAt: now,
      });
      chrome.storage.local.set({ [STORAGE_KEY]: store }, () => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ ok: true });
        }
      });
    });

    return true;
  }
};

chrome.runtime.onMessage.addListener(messageHandler);

export {};
