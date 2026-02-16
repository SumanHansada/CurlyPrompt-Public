import type { CoverageReportOptions } from "monocart-coverage-reports";

const coverageOptions: CoverageReportOptions = {
  name: "CurlyPrompt E2E Coverage",
  reports: ["console-details", "v8", "lcovonly"],
  outputDir: "./coverage-e2e",
};

export default coverageOptions;
