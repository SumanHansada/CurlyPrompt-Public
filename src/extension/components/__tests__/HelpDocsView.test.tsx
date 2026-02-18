import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { HelpDocsView } from "../dashboard/HelpDocsView";
import { ThemeProvider } from "@/components/theme-provider";

function renderDocs() {
  return render(
    <ThemeProvider defaultTheme="dark">
      <HelpDocsView />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe("HelpDocsView", () => {
  it("renders the page title", () => {
    renderDocs();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/docs|help/i);
  });

  it("renders all 9 documentation sections", () => {
    renderDocs();
    const sections = screen.getAllByRole("heading", { level: 2 });
    expect(sections.length).toBe(9);
  });

  it("renders Getting Started section", () => {
    renderDocs();
    expect(screen.getByText(/Getting Started/i)).toBeInTheDocument();
  });

  it("renders Templates & Variables section", () => {
    renderDocs();
    expect(screen.getByText(/Templates & Variables/i)).toBeInTheDocument();
  });

  it("renders Template Editor section", () => {
    renderDocs();
    expect(screen.getByText(/Template Editor/i)).toBeInTheDocument();
  });

  it("renders Popup section", () => {
    renderDocs();
    expect(screen.getByText(/Popup \(Side Panel\)/i)).toBeInTheDocument();
  });

  it("renders Library & Collections section", () => {
    renderDocs();
    expect(screen.getByText(/Library & Collections/i)).toBeInTheDocument();
  });

  it("renders AI Tool Injection section", () => {
    renderDocs();
    expect(screen.getByText(/AI Tool Injection/i)).toBeInTheDocument();
  });

  it("renders Import & Export section", () => {
    renderDocs();
    expect(screen.getByText(/Import & Export/i)).toBeInTheDocument();
  });

  it("renders Settings Overview section", () => {
    renderDocs();
    expect(screen.getByText(/Settings Overview/i)).toBeInTheDocument();
  });

  it("renders Keyboard Shortcuts section with table", () => {
    renderDocs();
    expect(screen.getByText(/Keyboard Shortcuts/i)).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("renders system variables", () => {
    renderDocs();
    expect(screen.getByText("{{current_date}}")).toBeInTheDocument();
    expect(screen.getByText("{{timezone}}")).toBeInTheDocument();
  });

  it("renders supported AI tools", () => {
    renderDocs();
    expect(screen.getByText("ChatGPT")).toBeInTheDocument();
    expect(screen.getByText("Claude")).toBeInTheDocument();
    expect(screen.getByText("Gemini")).toBeInTheDocument();
  });

  it("renders keyboard shortcuts in the table", () => {
    renderDocs();
    expect(screen.getByText("⌘ / Ctrl + K")).toBeInTheDocument();
    expect(screen.getByText("⌘ / Ctrl + E")).toBeInTheDocument();
    expect(screen.getByText("⌘ / Ctrl + S")).toBeInTheDocument();
    expect(screen.getByText("Escape")).toBeInTheDocument();
  });

  it("renders the ThemeToggle in header", () => {
    const { container } = renderDocs();
    const header = container.querySelector("header");
    expect(header).toBeInTheDocument();
    const button = header?.querySelector("button");
    expect(button).toBeInTheDocument();
  });

  it("renders variable type list items", () => {
    renderDocs();
    expect(screen.getByText("Text")).toBeInTheDocument();
    expect(screen.getByText("Text Area")).toBeInTheDocument();
    expect(screen.getByText("Boolean")).toBeInTheDocument();
  });

  it("renders conditional syntax block", () => {
    renderDocs();
    expect(screen.getByText(/\{\{#if variable\}\}/)).toBeInTheDocument();
    expect(screen.getByText(/\{\{else\}\}/)).toBeInTheDocument();
    expect(screen.getByText(/\{\{\/if\}\}/)).toBeInTheDocument();
  });
});
