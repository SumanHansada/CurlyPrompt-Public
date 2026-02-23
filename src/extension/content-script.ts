// Content script for multiple AI platforms (ChatGPT, Claude, Gemini).
// Handles prompt injection and provides a floating action button (FAB)
// for saving selected text as reusable templates.

type SupportedPlatform = "chatgpt" | "claude" | "gemini" | null;

function detectPlatform(): SupportedPlatform {
  const host = window.location.hostname;
  if (host.includes("chatgpt.com") || host.includes("openai.com")) return "chatgpt";
  if (host.includes("claude.ai")) return "claude";
  if (host.includes("gemini.google.com")) return "gemini";
  return null;
}

// ---------------------------------------------------------------------------
// Prompt injection
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Floating Action Button (FAB) — save selected text as a template
// ---------------------------------------------------------------------------

function initFAB() {
  if (!detectPlatform()) return;

  const host = document.createElement("div");
  host.id = "curlyprompt-fab-host";
  host.style.cssText = "position:fixed;z-index:2147483647;bottom:24px;right:24px;";
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    *{box-sizing:border-box;margin:0;padding:0}
    .fab{
      width:44px;height:44px;border-radius:50%;
      background:#1a1a2e;border:2px solid rgba(168,85,247,.4);
      cursor:pointer;display:flex;align-items:center;justify-content:center;
      opacity:.6;transition:all .2s;
      box-shadow:0 2px 12px rgba(0,0,0,.3);position:relative;
    }
    .fab:hover{opacity:1;transform:scale(1.1);border-color:rgba(168,85,247,.8)}
    .fab.has-selection{opacity:1;border-color:#a855f7;animation:pulse 2s infinite}
    .fab.has-selection::after{
      content:'';position:absolute;top:-2px;right:-2px;
      width:10px;height:10px;background:#22c55e;
      border-radius:50%;border:2px solid #1a1a2e;
    }
    .fab.clipboard-active{opacity:1;border-color:#22c55e;animation:none}
    .fab.clipboard-active::after{
      content:'';position:absolute;top:-2px;right:-2px;
      width:10px;height:10px;background:#22c55e;
      border-radius:50%;border:2px solid #1a1a2e;
      animation:dot-ping .8s ease-out;
    }
    .fab.clipboard-active .ripple{
      position:absolute;inset:0;border-radius:50%;pointer-events:none;
      border:2px solid #22c55e;animation:ripple-out .8s ease-out forwards;
    }
    .fab.clipboard-active .ripple:nth-child(2){animation-delay:.15s}
    .fab img{width:28px;height:28px;border-radius:50%}
    @keyframes pulse{
      0%,100%{box-shadow:0 2px 12px rgba(0,0,0,.3)}
      50%{box-shadow:0 0 0 6px rgba(168,85,247,.15)}
    }
    @keyframes ripple-out{
      0%{transform:scale(1);opacity:.7}
      100%{transform:scale(2.2);opacity:0}
    }
    @keyframes dot-ping{
      0%{transform:scale(1);opacity:1}
      50%{transform:scale(1.8);opacity:.5}
      100%{transform:scale(1);opacity:1}
    }
    .popover{
      position:absolute;bottom:52px;right:0;width:300px;
      background:#1a1a2e;border:1px solid rgba(168,85,247,.3);
      border-radius:12px;padding:16px;
      box-shadow:0 8px 32px rgba(0,0,0,.5);
      display:none;flex-direction:column;gap:12px;
      font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      color:#e5e7eb;
    }
    .popover.open{display:flex}
    .popover-title{font-size:13px;font-weight:600;color:#a855f7}
    .popover-preview{
      font-size:12px;color:#9ca3af;max-height:60px;overflow:hidden;
      line-height:1.4;border-left:2px solid rgba(168,85,247,.3);padding-left:8px;
    }
    .popover input{
      width:100%;padding:8px 12px;border-radius:8px;
      border:1px solid rgba(255,255,255,.1);
      background:rgba(255,255,255,.05);color:#e5e7eb;font-size:13px;outline:none;
    }
    .popover input:focus{border-color:rgba(168,85,247,.5)}
    .popover input::placeholder{color:#6b7280}
    .popover-actions{display:flex;gap:8px}
    .btn{
      flex:1;padding:8px 12px;border-radius:8px;border:none;
      font-size:13px;font-weight:500;cursor:pointer;transition:all .15s;
    }
    .btn-save{background:#a855f7;color:#fff}
    .btn-save:hover{background:#9333ea}
    .btn-save:disabled{opacity:.5;cursor:not-allowed}
    .btn-cancel{background:rgba(255,255,255,.05);color:#9ca3af;border:1px solid rgba(255,255,255,.1)}
    .btn-cancel:hover{background:rgba(255,255,255,.1)}
    .toast{
      position:absolute;bottom:52px;right:0;padding:8px 16px;border-radius:8px;
      font-size:13px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      white-space:nowrap;opacity:0;transform:translateY(4px);
      transition:all .2s;pointer-events:none;
    }
    .toast.success{background:#166534;color:#bbf7d0}
    .toast.error{background:#991b1b;color:#fecaca}
    .toast.show{opacity:1;transform:translateY(0)}
  `;
  shadow.appendChild(style);

  const container = document.createElement("div");
  container.style.cssText = "position:relative;";
  shadow.appendChild(container);

  const fab = document.createElement("button");
  fab.className = "fab";
  fab.title = "CurlyPrompt";
  const iconUrl = chrome.runtime.getURL("icons/icon-round-48.png");
  fab.innerHTML = `<span class="ripple"></span><span class="ripple"></span><img src="${iconUrl}" alt="CurlyPrompt"/>`;
  container.appendChild(fab);

  const popover = document.createElement("div");
  popover.className = "popover";
  popover.innerHTML = `
    <div class="popover-title">Save as Template</div>
    <div class="popover-preview"></div>
    <input type="text" placeholder="Template name…" />
    <div class="popover-actions">
      <button class="btn btn-cancel">Cancel</button>
      <button class="btn btn-save">Save</button>
    </div>
  `;
  container.appendChild(popover);

  const toast = document.createElement("div");
  toast.className = "toast";
  container.appendChild(toast);

  const previewEl = popover.querySelector(".popover-preview") as HTMLDivElement;
  const nameInput = popover.querySelector("input") as HTMLInputElement;
  const cancelBtn = popover.querySelector(".btn-cancel") as HTMLButtonElement;
  const saveBtn = popover.querySelector(".btn-save") as HTMLButtonElement;

  let selectedText = "";
  let capturedText = "";
  let popoverOpen = false;

  function isContextValid(): boolean {
    try {
      return !!chrome.runtime?.id;
    } catch {
      return false;
    }
  }

  function teardown() {
    host.remove();
  }

  function safeSendMessage(
    msg: Record<string, unknown>,
    cb?: (response: { ok: boolean; error?: string } | undefined) => void,
  ) {
    if (!isContextValid()) {
      teardown();
      return;
    }
    try {
      if (cb) {
        chrome.runtime.sendMessage(msg, cb);
      } else {
        chrome.runtime.sendMessage(msg);
      }
    } catch {
      teardown();
    }
  }

  function showToast(message: string, variant: "success" | "error") {
    toast.textContent = message;
    toast.className = `toast ${variant} show`;
    setTimeout(() => {
      toast.className = "toast";
    }, 2500);
  }

  function closePopover() {
    popoverOpen = false;
    capturedText = "";
    popover.classList.remove("open");
    nameInput.value = "";
  }

  function openPopover() {
    if (!selectedText) return;
    capturedText = selectedText;
    popoverOpen = true;
    previewEl.textContent =
      capturedText.length > 150 ? capturedText.slice(0, 150) + "…" : capturedText;
    popover.classList.add("open");
    nameInput.focus();
  }

  document.addEventListener("mouseup", () => {
    if (popoverOpen) return;
    setTimeout(() => {
      const sel = window.getSelection()?.toString().trim() ?? "";
      selectedText = sel;
      fab.classList.toggle("has-selection", sel.length > 0);
    }, 10);
  });

  let clipboardTimer: ReturnType<typeof setTimeout> | null = null;

  function highlightClipboard(text: string) {
    if (!text) return;
    selectedText = text;
    fab.classList.remove("has-selection", "clipboard-active");
    void fab.offsetWidth;
    fab.classList.add("clipboard-active");
    if (clipboardTimer) clearTimeout(clipboardTimer);
    clipboardTimer = setTimeout(() => {
      fab.classList.remove("clipboard-active");
      fab.classList.add("has-selection");
    }, 2000);
  }

  // Inject clipboard patch via background (main world) so Copy buttons
  // that use navigator.clipboard.write() or writeText() trigger the FAB.
  if (isContextValid()) {
    try {
      chrome.runtime.sendMessage({ type: "INJECT_CLIPBOARD_PATCH" });
    } catch {
      /* context invalidated */
    }
  }

  window.addEventListener("message", (e) => {
    if (e.source !== window) return;
    if (e.data?.source === "curlyprompt-clip" && typeof e.data.text === "string") {
      highlightClipboard(e.data.text.trim());
    }
  });

  // Also catch native copy (Ctrl+C / Cmd+C / right-click copy)
  document.addEventListener("copy", () => {
    setTimeout(() => {
      const sel = window.getSelection()?.toString().trim() ?? "";
      highlightClipboard(sel);
    }, 10);
  });

  fab.addEventListener("click", (e) => {
    e.stopPropagation();
    if (popoverOpen) {
      closePopover();
      return;
    }
    if (selectedText) {
      openPopover();
    } else {
      safeSendMessage({ type: "TOGGLE_SIDE_PANEL" });
    }
  });

  cancelBtn.addEventListener("click", () => closePopover());

  saveBtn.addEventListener("click", () => {
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.style.borderColor = "#ef4444";
      setTimeout(() => {
        nameInput.style.borderColor = "";
      }, 1500);
      return;
    }
    saveBtn.disabled = true;
    safeSendMessage({ type: "SAVE_TEMPLATE", name, template: capturedText }, (response) => {
      saveBtn.disabled = false;
      if (response?.ok) {
        showToast("Template saved!", "success");
        closePopover();
        selectedText = "";
        fab.classList.remove("has-selection");
      } else {
        showToast(response?.error ?? "Failed to save", "error");
      }
    });
  });

  for (const evt of ["keyup", "keypress", "input"] as const) {
    nameInput.addEventListener(evt, (e) => e.stopPropagation());
  }
  nameInput.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") saveBtn.click();
    if (e.key === "Escape") closePopover();
  });

  document.addEventListener("mousedown", (e) => {
    if (popoverOpen && !host.contains(e.target as Node)) {
      closePopover();
    }
  });
}

initFAB();
