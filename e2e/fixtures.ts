import { test as base, expect } from "@playwright/test";

const test = base.extend<{ _e2eCoverage: void }>({
  _e2eCoverage: [
    async ({ context }, use, testInfo) => {
      const withCoverage = process.env.COVERAGE === "1";
      const isChromium = testInfo.project.name === "chromium";

      const handlePage = async (page: {
        coverage: {
          startJSCoverage: (opts?: object) => Promise<void>;
          stopJSCoverage: () => Promise<unknown>;
          startCSSCoverage: (opts?: object) => Promise<void>;
          stopCSSCoverage: () => Promise<unknown>;
        };
      }) => {
        if (!withCoverage) return;
        await Promise.all([
          page.coverage.startJSCoverage({ resetOnNavigation: false }),
          page.coverage.startCSSCoverage({ resetOnNavigation: false }),
        ]);
      };

      if (isChromium && withCoverage) {
        context.on("page", handlePage);
      }

      await use(undefined);

      if (isChromium && withCoverage) {
        context.off("page", handlePage);
        const coverageList = await Promise.all(
          context.pages().map(async (page) => {
            const js = await page.coverage.stopJSCoverage();
            const css = await page.coverage.stopCSSCoverage();
            return [...js, ...css];
          }),
        );
        const MCR = (await import("monocart-coverage-reports")).default;
        const coverageOptions = (await import("./mcr.config")).default;
        const mcr = MCR(coverageOptions);
        await mcr.add(coverageList.flat());
      }
    },
    { scope: "test", auto: true },
  ],
});

export { test, expect };
