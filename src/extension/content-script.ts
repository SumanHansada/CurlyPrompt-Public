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
    // Same flow as Claude/Gemini: use contenteditable div (ChatGPT uses it for the prompt area)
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
  // Focus the element first
  element.focus();

  if (element instanceof HTMLTextAreaElement) {
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  if (element.getAttribute("contenteditable") === "true") {
    // For contenteditable, we might need to clear existing content or append.
    // Usually replacing is expected for a template injection.
    element.textContent = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.source !== "curlyprompt" || data.type !== "INJECT_PROMPT") return;

  const platform = detectPlatform();
  if (!platform) return;

  const target = findInput(platform);
  if (!target) {
    console.warn("[CurlyPrompt] Could not find input element for platform:", platform);
    return;
  }

  setPromptValue(target, String(data.prompt ?? ""));
});
