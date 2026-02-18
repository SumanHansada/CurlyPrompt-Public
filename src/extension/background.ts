// MV3 background service worker.
// - Clicking the extension icon opens the side panel (setPanelBehavior).
// - Clicking "Templates" in the side panel opens the full-page dashboard.
// - Handles messages from the UI to inject prompts into AI sites.

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

const messageHandler = (
  message: unknown,
  _sender: chrome.runtime.MessageSender,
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
};

chrome.runtime.onMessage.addListener(messageHandler);
