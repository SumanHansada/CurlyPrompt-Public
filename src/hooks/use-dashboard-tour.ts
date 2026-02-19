import { useMemo, useCallback, useEffect, useRef } from "react";
import Shepherd from "shepherd.js";
import i18n from "@/i18n";
import { saveSettings, type AppSettings } from "@/lib/settings";

const t = (key: string) => i18n.t(`tour.${key}`);

function pinImageSrc(): string {
  return typeof chrome !== "undefined" && chrome.runtime?.getURL
    ? chrome.runtime.getURL("images/pin-curly-prompt.png")
    : "images/pin-curly-prompt.png";
}

const TOUR_PARAM = "tour";

function hasTourParam(): boolean {
  return new URLSearchParams(window.location.search).has(TOUR_PARAM);
}

function clearTourParam(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete(TOUR_PARAM);
  window.history.replaceState({}, "", url.toString());
}

interface UseDashboardTourOptions {
  settings: AppSettings | null;
}

export function useDashboardTour({ settings }: UseDashboardTourOptions) {
  const tourRef = useRef<InstanceType<typeof Shepherd.Tour> | null>(null);

  const tour = useMemo(() => {
    const instance = new Shepherd.Tour({
      useModalOverlay: false,
      keyboardNavigation: true,
      defaultStepOptions: {
        classes: "curlyprompt-tour",
        scrollTo: false,
        cancelIcon: { enabled: true },
        modalOverlayOpeningPadding: 8,
        modalOverlayOpeningRadius: 8,
      },
    });

    instance.addSteps([
      {
        id: "sidebar",
        attachTo: { element: '[data-tour="sidebar-library"]', on: "right" },
        text: `<div class="tour-step-content">
          <h3>${t("dashLibraryTitle")}</h3>
          <p>${t("dashLibraryDesc")}</p>
        </div>`,
        buttons: [
          { text: t("skip"), action: instance.cancel, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "collections",
        attachTo: { element: '[data-tour="sidebar-collections"]', on: "right" },
        text: `<div class="tour-step-content">
          <h3>${t("dashCollectionsTitle")}</h3>
          <p>${t("dashCollectionsDesc")}</p>
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "create-template",
        attachTo: { element: '[data-tour="create-template"]', on: "bottom" },
        text: `<div class="tour-step-content">
          <h3>${t("dashCreateTitle")}</h3>
          <p>${t("dashCreateDesc")}</p>
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "template-grid",
        attachTo: { element: '[data-tour="template-grid"]', on: "top" },
        text: `<div class="tour-step-content">
          <h3>${t("dashGridTitle")}</h3>
          <p>${t("dashGridDesc")}</p>
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "settings",
        attachTo: { element: '[data-tour="sidebar-settings"]', on: "right" },
        text: `<div class="tour-step-content">
          <h3>${t("dashSettingsTitle")}</h3>
          <p>${t("dashSettingsDesc")}</p>
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "pin-reminder",
        text: `<div class="tour-step-content">
          <h3>${t("dashPinTitle")}</h3>
          <p>${t("dashPinDesc")}</p>
          <img src="${pinImageSrc()}" alt="Pin CurlyPrompt" style="margin-top:0.75rem;border-radius:0.75rem;border:1px solid rgba(0,0,0,0.1);max-width:100%;" />
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("done"), action: instance.complete, classes: "tour-btn-primary" },
        ],
      },
    ]);

    return instance;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language]);

  useEffect(() => {
    tourRef.current = tour;

    const onComplete = () => {
      clearTourParam();
      void saveSettings({ hasCompletedOnboarding: true });
    };
    const onCancel = () => {
      clearTourParam();
      void saveSettings({ hasCompletedOnboarding: true });
    };

    tour.on("complete", onComplete);
    tour.on("cancel", onCancel);

    return () => {
      tour.off("complete", onComplete);
      tour.off("cancel", onCancel);
      if (tour.isActive()) tour.cancel();
    };
  }, [tour]);

  useEffect(() => {
    if (!settings) return;
    if (hasTourParam() && !tour.isActive()) {
      const timer = setTimeout(() => tour.start(), 600);
      return () => clearTimeout(timer);
    }
  }, [settings, tour]);

  const startTour = useCallback(() => {
    if (!tour.isActive()) tour.start();
  }, [tour]);

  return { startTour };
}
