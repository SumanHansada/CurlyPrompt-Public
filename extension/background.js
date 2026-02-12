// CurlyPrompt background service worker (MV3).
// This is a minimal placeholder; full logic will be implemented in TypeScript
// and bundled here.

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "PING") {
    sendResponse({ ok: true, type: "PONG" });
    return true;
  }
});

