import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Spinner } from "../ui/spinner";

describe("Spinner", () => {
  it("renders with role=status", () => {
    render(<Spinner />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("has accessible loading label", () => {
    render(<Spinner />);
    expect(screen.getByLabelText("Loading")).toBeInTheDocument();
  });

  it("applies default size classes", () => {
    const { container } = render(<Spinner />);
    const sizeDiv = container.querySelector(".h-8");
    expect(sizeDiv).toBeInTheDocument();
  });

  it("applies sm size classes", () => {
    const { container } = render(<Spinner size="sm" />);
    const sizeDiv = container.querySelector(".h-5");
    expect(sizeDiv).toBeInTheDocument();
  });

  it("applies lg size classes", () => {
    const { container } = render(<Spinner size="lg" />);
    const sizeDiv = container.querySelector(".h-12");
    expect(sizeDiv).toBeInTheDocument();
  });

  it("passes custom className", () => {
    render(<Spinner className="my-custom-class" />);
    const status = screen.getByRole("status");
    expect(status.className).toContain("my-custom-class");
  });

  it("contains animated gradient ring", () => {
    const { container } = render(<Spinner />);
    const ring = container.querySelector(".animate-spin");
    expect(ring).toBeInTheDocument();
  });
});
