import type { FullConfig } from "@playwright/test";
// Only load MCR when COVERAGE=1 to avoid requiring it for plain e2e runs
async function globalSetup(_config: FullConfig) {
  if (process.env.COVERAGE !== "1") return;
  const MCR = (await import("monocart-coverage-reports")).default;
  const coverageOptions = (await import("./mcr.config")).default;
  const mcr = MCR(coverageOptions);
  await mcr.cleanCache();
}

export default globalSetup;
