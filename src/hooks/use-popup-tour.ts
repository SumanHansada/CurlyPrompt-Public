import { useMemo, useCallback, useEffect } from "react";
import Shepherd from "shepherd.js";
import i18n from "@/i18n";
import { saveSettings, type AppSettings } from "@/lib/settings";

const t = (key: string) => i18n.t(`tour.${key}`);

function pinImageSrc(): string {
  return typeof chrome !== "undefined" && chrome.runtime?.getURL
    ? chrome.runtime.getURL("images/pin-curly-prompt.png")
    : "images/pin-curly-prompt.png";
}

interface UsePopupTourOptions {
  settings: AppSettings | null;
  onOpenDashboardTour: () => void;
}

export function usePopupTour({ settings, onOpenDashboardTour }: UsePopupTourOptions) {
  const tour = useMemo(() => {
    const instance = new Shepherd.Tour({
      useModalOverlay: false,
      keyboardNavigation: true,
      defaultStepOptions: {
        classes: "curlyprompt-tour",
        scrollTo: false,
        cancelIcon: { enabled: true },
        modalOverlayOpeningPadding: 6,
        modalOverlayOpeningRadius: 8,
      },
    });

    instance.addSteps([
      {
        id: "popup-welcome",
        text: `<div class="tour-step-content">
          <h3>${t("popupWelcomeTitle")}</h3>
          <p>${t("popupWelcomeDesc")}</p>
        </div>`,
        buttons: [
          { text: t("skip"), action: instance.cancel, classes: "tour-btn-secondary" },
          { text: t("start"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "popup-pin",
        text: `<div class="tour-step-content">
          <h3>${t("popupPinTitle")}</h3>
          <p>${t("popupPinDesc")}</p>
          <img src="${pinImageSrc()}" alt="Pin CurlyPrompt" style="margin-top:0.75rem;border-radius:0.75rem;border:1px solid rgba(0,0,0,0.1);max-width:100%;" />
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "popup-template-selector",
        attachTo: { element: '[data-tour="template-selector"]', on: "bottom" },
        text: `<div class="tour-step-content">
          <h3>${t("popupSelectTitle")}</h3>
          <p>${t("popupSelectDesc")}</p>
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "popup-inject",
        attachTo: { element: '[data-tour="inject-actions"]', on: "top" },
        text: `<div class="tour-step-content">
          <h3>${t("popupInjectTitle")}</h3>
          <p>${t("popupInjectDesc")}</p>
        </div>`,
        buttons: [
          { text: t("back"), action: instance.back, classes: "tour-btn-secondary" },
          { text: t("next"), action: instance.next, classes: "tour-btn-primary" },
        ],
      },
      {
        id: "popup-open-dashboard",
        attachTo: { element: '[data-tour="open-dashboard"]', on: "bottom" },
        text: `<div class="tour-step-content">
          <h3>${t("popupDashboardTitle")}</h3>
          <p>${t("popupDashboardDesc")}</p>
        </div>`,
        buttons: [
          { text: t("done"), action: instance.complete, classes: "tour-btn-secondary" },
          {
            text: t("continueDashboard"),
            action: () => {
              instance.complete();
              onOpenDashboardTour();
            },
            classes: "tour-btn-primary",
          },
        ],
      },
    ]);

    return instance;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onOpenDashboardTour, i18n.language]);

  useEffect(() => {
    const onComplete = () => {
      void saveSettings({ hasCompletedOnboarding: true });
    };
    const onCancel = () => {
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
    if (!settings.hasCompletedOnboarding && !tour.isActive()) {
      const timer = setTimeout(() => tour.start(), 500);
      return () => clearTimeout(timer);
    }
  }, [settings, tour]);

  const startTour = useCallback(() => {
    if (!tour.isActive()) tour.start();
  }, [tour]);

  return { startTour };
}
