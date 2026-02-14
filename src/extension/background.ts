// MV3 background service worker.
// - Clicking the extension icon opens the side panel (setPanelBehavior).
// - Clicking "Templates" in the side panel opens the full-page dashboard.
// - Handles messages from the UI to inject prompts into AI sites.

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object") return;

  if (message.type === "PING") {
    sendResponse({ ok: true, type: "PONG" });
    return;
  }

  if (message.type === "OPEN_DASHBOARD") {
    const url = chrome.runtime.getURL("dist/extension/index.html");
    chrome.tabs.create({ url });
    return;
  }

  if (message.type === "OPEN_SETTINGS") {
    const url = chrome.runtime.getURL("dist/extension/index.html#/settings");
    chrome.tabs.create({ url });
    return;
  }

  if (message.type === "INJECT_PROMPT") {
    const { prompt } = message as { prompt: string };

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      const tabId = tab?.id;
      const url = tab?.url;
      if (!tabId || !url) return;
      // Scripting is not allowed on chrome://, edge://, or other restricted URLs
      if (!url.startsWith("http://") && !url.startsWith("https://")) return;

      chrome.scripting.executeScript({
        target: { tabId },
        func: (p: string) => {
          window.postMessage({ source: "curlyprompt", type: "INJECT_PROMPT", prompt: p }, "*");
        },
        args: [prompt],
      });
    });
  }
});
