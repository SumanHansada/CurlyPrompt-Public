import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PopupHeader } from "../popup/PopupHeader";
import { ThemeProvider } from "@/components/theme-provider";

function renderHeader(props = {}) {
  return render(
    <ThemeProvider defaultTheme="dark">
      <PopupHeader {...props} />
    </ThemeProvider>,
  );
}

describe("PopupHeader", () => {
  it("renders the app name", () => {
    renderHeader();
    expect(screen.getByText("CurlyPrompt")).toBeInTheDocument();
  });

  it("renders the version string", () => {
    renderHeader();
    expect(screen.getByText(/v\d/)).toBeInTheDocument();
  });

  it("renders all header buttons", () => {
    renderHeader();
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(4);
  });

  it("calls onOpenTour when tour button is clicked", () => {
    const onOpenTour = vi.fn();
    renderHeader({ onOpenTour });

    const tourButton = screen.getByTitle(/tour/i);
    fireEvent.click(tourButton);
    expect(onOpenTour).toHaveBeenCalledOnce();
  });

  it("calls onOpenTemplates when dashboard button is clicked", () => {
    const onOpenTemplates = vi.fn();
    renderHeader({ onOpenTemplates });

    const dataTourButton = document.querySelector('[data-tour="open-dashboard"]') as HTMLElement;
    expect(dataTourButton).toBeTruthy();
    fireEvent.click(dataTourButton);
    expect(onOpenTemplates).toHaveBeenCalledOnce();
  });

  it("calls onOpenSettings when settings button is clicked", () => {
    const onOpenSettings = vi.fn();
    renderHeader({ onOpenSettings });

    const buttons = screen.getAllByRole("button");
    const settingsButton = buttons[buttons.length - 1];
    fireEvent.click(settingsButton);
    expect(onOpenSettings).toHaveBeenCalledOnce();
  });

  it("has data-tour attribute on dashboard button", () => {
    renderHeader();
    const el = document.querySelector('[data-tour="open-dashboard"]');
    expect(el).toBeInTheDocument();
  });
});
