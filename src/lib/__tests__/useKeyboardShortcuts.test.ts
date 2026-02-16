import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { useKeyboardShortcuts } from "../useKeyboardShortcuts";

describe("useKeyboardShortcuts", () => {
  it("calls mod+s handler on Ctrl+S", () => {
    const onSave = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+s": onSave }));

    fireEvent.keyDown(window, { key: "s", ctrlKey: true });
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("calls mod+s handler on Meta+S (macOS)", () => {
    const onSave = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+s": onSave }));

    fireEvent.keyDown(window, { key: "s", metaKey: true });
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("calls mod+n handler on Ctrl+N", () => {
    const onNew = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+n": onNew }));

    fireEvent.keyDown(window, { key: "n", ctrlKey: true });
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it("calls mod+k handler on Ctrl+K", () => {
    const onSearch = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+k": onSearch }));

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("calls escape handler on Escape key", () => {
    const onEscape = vi.fn();
    renderHook(() => useKeyboardShortcuts({ escape: onEscape }));

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it("does not call handler for unregistered shortcuts", () => {
    const onSave = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+s": onSave }));

    fireEvent.keyDown(window, { key: "n", ctrlKey: true });
    expect(onSave).not.toHaveBeenCalled();
  });

  it("does not trigger mod shortcuts without modifier key", () => {
    const onSave = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+s": onSave }));

    fireEvent.keyDown(window, { key: "s" });
    expect(onSave).not.toHaveBeenCalled();
  });

  it("prevents default on mod+s", () => {
    const onSave = vi.fn();
    renderHook(() => useKeyboardShortcuts({ "mod+s": onSave }));

    const event = new KeyboardEvent("keydown", {
      key: "s",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    const preventSpy = vi.spyOn(event, "preventDefault");
    window.dispatchEvent(event);
    expect(preventSpy).toHaveBeenCalled();
  });
});
