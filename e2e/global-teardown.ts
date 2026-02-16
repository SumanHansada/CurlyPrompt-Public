import type { FullConfig } from "@playwright/test";

async function globalTeardown(_config: FullConfig) {
  if (process.env.COVERAGE !== "1") return;
  const MCR = (await import("monocart-coverage-reports")).default;
  const coverageOptions = (await import("./mcr.config")).default;
  const mcr = MCR(coverageOptions);
  await mcr.generate();
}

export default globalTeardown;
