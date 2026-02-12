// MV3 background service worker.
// - The popup appears as an overlay when clicking the extension icon (via manifest default_popup).
// - Clicking "Templates" in the popup opens the full-page dashboard.
// - Handles messages from the UI to inject prompts into AI sites.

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

  if (message.type === "INJECT_PROMPT") {
    const { prompt } = message as { prompt: string };

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0]?.id;
      if (!tabId) return;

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
