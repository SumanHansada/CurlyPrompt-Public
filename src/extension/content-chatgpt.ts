// Content script for ChatGPT integration.
// Listens for messages from the injected script and writes into the chat input.

function findChatGPTInput(): HTMLTextAreaElement | HTMLDivElement | null {
  // ChatGPT prompt area: name="prompt-textarea" (preferred), then any textarea, then contenteditable.
  const promptTextarea = document.querySelector<HTMLTextAreaElement>(
    'textarea[name="prompt-textarea"]',
  );
  if (promptTextarea) return promptTextarea;

  const textarea = document.querySelector<HTMLTextAreaElement>("textarea");
  if (textarea) return textarea;

  const editableDiv = document.querySelector<HTMLDivElement>('[contenteditable="true"]');
  return editableDiv;
}

function setPromptValue(element: HTMLTextAreaElement | HTMLDivElement, value: string) {
  if (element instanceof HTMLTextAreaElement) {
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  element.textContent = value;
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.source !== "curlyprompt" || data.type !== "INJECT_PROMPT") return;

  const target = findChatGPTInput();
  if (!target) return;

  setPromptValue(target, String(data.prompt ?? ""));
});
