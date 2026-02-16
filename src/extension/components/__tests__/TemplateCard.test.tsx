import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TemplateCard } from "../dashboard/TemplateCard";
import type { TagRecord, Template } from "@/lib/types";

const globalTags: TagRecord[] = [
  { id: "tag-coding", name: "coding", createdAt: "2025-01-01T00:00:00Z" },
  { id: "tag-marketing", name: "marketing", createdAt: "2025-01-01T00:00:00Z" },
];

const template: Template = {
  id: "tpl-1",
  source: "local",
  name: "Test Template",
  description: "A test template",
  template: "Hello {{name}}, welcome to {{place}}!",
  variables: [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "place", label: "Place", type: "text", required: false },
  ],
  tagIds: ["tag-coding", "tag-marketing"],
  isFavorite: false,
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

describe("TemplateCard", () => {
  it("renders the template name", () => {
    render(<TemplateCard template={template} />);
    expect(screen.getByText("Test Template")).toBeInTheDocument();
  });

  it("renders template preview text", () => {
    const { container } = render(<TemplateCard template={template} />);
    const preview = container.querySelector("[class*='font-mono']");
    expect(preview).toBeInTheDocument();
    expect(preview!.textContent).toContain("Hello");
    expect(preview!.textContent).toContain("{{name}}");
  });

  it("renders tags as badges", () => {
    render(<TemplateCard template={template} globalTags={globalTags} />);
    expect(screen.getByText("coding")).toBeInTheDocument();
    expect(screen.getByText("marketing")).toBeInTheDocument();
  });

  it("calls onToggleFavorite when star is clicked", () => {
    const onToggleFavorite = vi.fn();
    render(<TemplateCard template={template} onToggleFavorite={onToggleFavorite} />);

    // Star button is the first button
    const starButton = screen.getAllByRole("button")[0];
    fireEvent.click(starButton);
    expect(onToggleFavorite).toHaveBeenCalledWith("tpl-1");
  });

  it("calls onDelete when delete button is clicked", () => {
    const onDelete = vi.fn();
    render(<TemplateCard template={template} onDelete={onDelete} />);

    // Delete is the last action button
    const buttons = screen.getAllByRole("button");
    const deleteButton = buttons[buttons.length - 1];
    fireEvent.click(deleteButton);
    expect(onDelete).toHaveBeenCalledWith("tpl-1");
  });

  it("calls onEdit when edit button is clicked", () => {
    const onEdit = vi.fn();
    render(<TemplateCard template={template} onEdit={onEdit} />);

    // Edit button is second-to-last
    const buttons = screen.getAllByRole("button");
    const editButton = buttons[buttons.length - 2];
    fireEvent.click(editButton);
    expect(onEdit).toHaveBeenCalledWith("tpl-1");
  });

  it("calls onCopy when copy button is clicked", () => {
    const onCopy = vi.fn();
    render(<TemplateCard template={template} onCopy={onCopy} />);

    // Copy is the third button (after star)
    const buttons = screen.getAllByRole("button");
    const copyButton = buttons[1];
    fireEvent.click(copyButton);
    expect(onCopy).toHaveBeenCalledWith("tpl-1");
  });

  it("sets draggable attribute when draggable prop is true", () => {
    const { container } = render(<TemplateCard template={template} draggable />);
    const card = container.firstElementChild;
    expect(card).toHaveAttribute("draggable", "true");
  });

  it("fires onDragStart with template id", () => {
    const onDragStart = vi.fn();
    const { container } = render(
      <TemplateCard template={template} draggable onDragStart={onDragStart} />,
    );
    const card = container.firstElementChild as HTMLElement;
    fireEvent.dragStart(card);
    expect(onDragStart).toHaveBeenCalledWith(expect.any(Object), "tpl-1");
  });
});
