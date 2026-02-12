// MV3 background service worker (TypeScript).
// - Opens the full-page CurlyPrompt UI when the extension icon is clicked.
// - Handles messages from the UI to inject prompts into AI sites.

chrome.action.onClicked.addListener(() => {
  const url = chrome.runtime.getURL("dist/extension/popup.html");
  chrome.tabs.create({ url });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object") return;

  if (message.type === "PING") {
    sendResponse({ ok: true, type: "PONG" });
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
        args: [prompt]
      });
    });
  }
});

