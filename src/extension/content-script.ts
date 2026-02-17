// Content script for multiple AI platforms (ChatGPT, Claude, Gemini).
// Listens for messages from the injected script and writes into the chat input.

type SupportedPlatform = "chatgpt" | "claude" | "gemini" | null;

function detectPlatform(): SupportedPlatform {
  const host = window.location.hostname;
  if (host.includes("chatgpt.com") || host.includes("openai.com")) return "chatgpt";
  if (host.includes("claude.ai")) return "claude";
  if (host.includes("gemini.google.com")) return "gemini";
  return null;
}

function findInput(platform: SupportedPlatform): HTMLElement | null {
  if (platform === "chatgpt") {
    return document.querySelector<HTMLDivElement>('div[contenteditable="true"]');
  }

  if (platform === "claude") {
    return document.querySelector<HTMLDivElement>('div[contenteditable="true"].ProseMirror');
  }

  if (platform === "gemini") {
    return document.querySelector<HTMLDivElement>('div[contenteditable="true"]');
  }

  return null;
}

function setPromptValue(element: HTMLElement, value: string) {
  element.focus();

  if (element instanceof HTMLTextAreaElement) {
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  if (element.getAttribute("contenteditable") === "true") {
    element.textContent = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
}

function sendInjectionResult(ok: boolean, error?: string) {
  try {
    chrome.runtime.sendMessage({
      type: "INJECT_RESULT",
      ok,
      error: error ?? null,
    });
  } catch {
    // Extension context may be invalidated; nothing to do.
  }
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.source !== "curlyprompt" || data.type !== "INJECT_PROMPT") return;

  const platform = detectPlatform();
  if (!platform) {
    sendInjectionResult(false, "Unsupported platform");
    return;
  }

  const target = findInput(platform);
  if (!target) {
    sendInjectionResult(false, `Could not find input element on ${platform}`);
    return;
  }

  try {
    setPromptValue(target, String(data.prompt ?? ""));
    sendInjectionResult(true);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown injection error";
    sendInjectionResult(false, message);
  }
});
