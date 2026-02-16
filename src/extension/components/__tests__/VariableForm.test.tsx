import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { VariableForm } from "../popup/VariableForm";
import type { VariableConfig } from "@/lib/types";

// Mock ResizeObserver for ScrollArea and Slider
beforeEach(() => {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof window.ResizeObserver;
});

const textVar: VariableConfig = {
  key: "name",
  label: "Name",
  type: "text",
  required: true,
  description: "Enter your name",
};

const selectVar: VariableConfig = {
  key: "tone",
  label: "Tone",
  type: "select",
  required: false,
  options: ["Professional", "Casual", "Friendly"],
};

const numberVar: VariableConfig = {
  key: "word_count",
  label: "Word Count",
  type: "number",
  required: false,
  defaultValue: 500,
};

const boolVar: VariableConfig = {
  key: "include_examples",
  label: "Include Examples",
  type: "boolean",
  required: false,
};

describe("VariableForm", () => {
  it("shows empty state when no variables", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[]} values={{}} onChange={onChange} />);
    expect(screen.getByText(/No variables detected/)).toBeInTheDocument();
  });

  it("renders header with variable count", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[textVar, selectVar]} values={{}} onChange={onChange} />);
    expect(screen.getByText("Configure Variables")).toBeInTheDocument();
    expect(screen.getByText("2 variables detected")).toBeInTheDocument();
  });

  it("renders text input for text variable", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[textVar]} values={{}} onChange={onChange} />);
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your name")).toBeInTheDocument();
  });

  it("calls onChange when text input changes", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[textVar]} values={{}} onChange={onChange} />);

    const input = screen.getByPlaceholderText("Enter your name");
    fireEvent.change(input, { target: { value: "Alice" } });
    expect(onChange).toHaveBeenCalledWith("name", "Alice");
  });

  it("renders select trigger for select variable", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[selectVar]} values={{}} onChange={onChange} />);
    expect(screen.getByText("Tone")).toBeInTheDocument();
    // Radix Select renders options only when opened; verify trigger and placeholder
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByText("Select tone...")).toBeInTheDocument();
  });

  it("renders boolean toggle for boolean variable", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[boolVar]} values={{}} onChange={onChange} />);
    expect(screen.getByText("Include Examples")).toBeInTheDocument();
    expect(screen.getByText("Yes")).toBeInTheDocument();
    expect(screen.getByText("No")).toBeInTheDocument();
  });

  it("renders number slider for number variable", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[numberVar]} values={{}} onChange={onChange} />);
    expect(screen.getByText("Word Count")).toBeInTheDocument();
    expect(screen.getByText("Short (300)")).toBeInTheDocument();
    expect(screen.getByText("Medium (800)")).toBeInTheDocument();
    expect(screen.getByText("Long (1500+)")).toBeInTheDocument();
  });

  it("shows variable key badges", () => {
    const onChange = vi.fn();
    render(<VariableForm variables={[textVar, selectVar]} values={{}} onChange={onChange} />);
    expect(screen.getByText("{{name}}")).toBeInTheDocument();
    expect(screen.getByText("{{tone}}")).toBeInTheDocument();
  });

  it("renders all variable types together", () => {
    const onChange = vi.fn();
    render(
      <VariableForm
        variables={[textVar, selectVar, numberVar, boolVar]}
        values={{}}
        onChange={onChange}
      />,
    );
    expect(screen.getByText("4 variables detected")).toBeInTheDocument();
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Tone")).toBeInTheDocument();
    expect(screen.getByText("Word Count")).toBeInTheDocument();
    expect(screen.getByText("Include Examples")).toBeInTheDocument();
  });
});
