import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge, badgeVariants } from "../ui/badge";

describe("Badge", () => {
  it("renders children text", () => {
    render(<Badge>Test Badge</Badge>);
    expect(screen.getByText("Test Badge")).toBeInTheDocument();
  });

  it("applies default variant classes", () => {
    render(<Badge>Default</Badge>);
    const badge = screen.getByText("Default");
    expect(badge.className).toContain("bg-primary");
  });

  it("applies secondary variant", () => {
    render(<Badge variant="secondary">Secondary</Badge>);
    const badge = screen.getByText("Secondary");
    expect(badge.className).toContain("bg-secondary");
  });

  it("applies destructive variant", () => {
    render(<Badge variant="destructive">Error</Badge>);
    const badge = screen.getByText("Error");
    expect(badge.className).toContain("bg-destructive");
  });

  it("applies outline variant", () => {
    render(<Badge variant="outline">Outlined</Badge>);
    const badge = screen.getByText("Outlined");
    expect(badge.className).toContain("text-foreground");
  });

  const tagVariants = ["coding", "marketing", "content", "security"] as const;

  tagVariants.forEach((variant) => {
    it(`applies ${variant} tag variant`, () => {
      render(<Badge variant={variant}>{variant}</Badge>);
      const badge = screen.getByText(variant);
      expect(badge.className).toContain("border-transparent");
      expect(badge.className).toContain("rounded-full");
    });
  });

  it("applies success variant", () => {
    render(<Badge variant="success">OK</Badge>);
    const badge = screen.getByText("OK");
    expect(badge.className).toContain("text-emerald-700");
  });

  it("applies warning variant", () => {
    render(<Badge variant="warning">Warn</Badge>);
    const badge = screen.getByText("Warn");
    expect(badge.className).toContain("text-amber-700");
  });

  it("applies info variant", () => {
    render(<Badge variant="info">Info</Badge>);
    const badge = screen.getByText("Info");
    expect(badge.className).toContain("text-blue-700");
  });

  it("merges custom className", () => {
    render(<Badge className="extra-class">Styled</Badge>);
    const badge = screen.getByText("Styled");
    expect(badge.className).toContain("extra-class");
  });

  it("passes extra HTML attributes", () => {
    render(<Badge data-testid="badge-el">Attr</Badge>);
    expect(screen.getByTestId("badge-el")).toBeInTheDocument();
  });

  it("badgeVariants is a callable function", () => {
    const classes = badgeVariants({ variant: "default" });
    expect(classes).toContain("bg-primary");
  });
});
