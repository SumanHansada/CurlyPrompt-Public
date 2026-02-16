import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EditorPreview } from "../editor/EditorPreview";
import type { MultiPromptResult } from "@/lib/promptGenerator";

// Mock ResizeObserver for ScrollArea
beforeEach(() => {
  if (!window.ResizeObserver) {
    window.ResizeObserver = vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }));
  }
});

describe("EditorPreview", () => {
  it("renders Live Preview header", () => {
    render(<EditorPreview prompt="Hello world" />);
    expect(screen.getByText("Live Preview")).toBeInTheDocument();
  });

  it("displays the prompt text", () => {
    render(<EditorPreview prompt="Generated prompt content" />);
    expect(screen.getByText("Generated prompt content")).toBeInTheDocument();
  });

  it("shows placeholder when prompt is empty", () => {
    render(<EditorPreview prompt="" />);
    expect(screen.getByText("Fill in variables to see a live preview...")).toBeInTheDocument();
  });

  it("always shows content (no collapsible behavior)", () => {
    render(<EditorPreview prompt="Some content" />);
    expect(screen.getByText("Some content")).toBeInTheDocument();

    // Clicking header does not hide content (component is not collapsible)
    fireEvent.click(screen.getByText("Live Preview"));
    expect(screen.getByText("Some content")).toBeInTheDocument();
  });

  it("does not show variant button when no multiPrompts", () => {
    render(<EditorPreview prompt="Hello" multiPrompts={[]} />);
    expect(screen.queryByText(/All Variants/)).not.toBeInTheDocument();
  });

  it("shows variant button when multiPrompts provided", () => {
    const multiPrompts: MultiPromptResult[] = [
      {
        label: "Tone: Formal",
        prompt: "Write formally",
        variableKey: "tone",
        optionValue: "Formal",
      },
      {
        label: "Tone: Casual",
        prompt: "Write casually",
        variableKey: "tone",
        optionValue: "Casual",
      },
    ];
    render(<EditorPreview prompt="default" multiPrompts={multiPrompts} />);
    expect(screen.getByText("All Variants (2)")).toBeInTheDocument();
  });

  it("toggles between single and multi-prompt view", () => {
    const multiPrompts: MultiPromptResult[] = [
      {
        label: "Tone: Formal",
        prompt: "Write formally",
        variableKey: "tone",
        optionValue: "Formal",
      },
      {
        label: "Tone: Casual",
        prompt: "Write casually",
        variableKey: "tone",
        optionValue: "Casual",
      },
    ];
    render(<EditorPreview prompt="default prompt" multiPrompts={multiPrompts} />);

    // Initially shows single prompt
    expect(screen.getByText("default prompt")).toBeInTheDocument();

    // Click "All Variants" button
    fireEvent.click(screen.getByText("All Variants (2)"));

    // Should show multi-prompt view
    expect(screen.getByText("Tone: Formal")).toBeInTheDocument();
    expect(screen.getByText("Write formally")).toBeInTheDocument();
    expect(screen.getByText("Tone: Casual")).toBeInTheDocument();
    expect(screen.getByText("Write casually")).toBeInTheDocument();

    // Button should now say "Single"
    expect(screen.getByText("Single")).toBeInTheDocument();
  });

  it("renders resize handle when not collapsed", () => {
    const { container } = render(<EditorPreview prompt="test" />);
    // Resize handle has cursor-row-resize class
    const handle = container.querySelector(".cursor-row-resize");
    expect(handle).toBeInTheDocument();
  });

  it("always shows resize handle (component is not collapsible)", () => {
    const { container } = render(<EditorPreview prompt="test" />);
    const handle = container.querySelector(".cursor-row-resize");
    expect(handle).toBeInTheDocument();

    // Clicking header keeps resize handle visible
    fireEvent.click(screen.getByText("Live Preview"));
    expect(container.querySelector(".cursor-row-resize")).toBeInTheDocument();
  });
});
