import type { CommunityTemplate } from "./types";

/** Mock community templates for the marketplace (no backend yet). */
export const MOCK_COMMUNITY_TEMPLATES: CommunityTemplate[] = [
  {
    id: "cm-1",
    name: "Advanced SQL Architect",
    template:
      "Analyze the following database schema: `{{schema}}`. Generate an optimized `{{db type}}` query to handle the use case: {{use_case}}. Ensure proper indexing suggestions and query performance.",
    tags: ["DATABASE", "SQL"],
    authorHandle: "@sql_guru",
    upvotes: 1200,
    publishedAt: "2025-01-15T10:00:00Z",
  },
  {
    id: "cm-2",
    name: "Social Media Strategist",
    template:
      "Create a `{{platform}}` content calendar for `{{industry}}` focusing on {{goals}}. Include post ideas, optimal timing, and engagement strategies for the next 30 days.",
    tags: ["MARKETING"],
    authorHandle: "@creative_copy",
    upvotes: 856,
    publishedAt: "2025-01-20T14:30:00Z",
  },
  {
    id: "cm-3",
    name: "Jest Unit Test Creator",
    template:
      "Write comprehensive Jest unit tests for this React component: `{{component code}}`. Mock external dependencies and cover edge cases. Use React Testing Library.",
    tags: ["REACT", "TESTING"],
    authorHandle: "@testing_king",
    upvotes: 2400,
    publishedAt: "2025-01-10T08:00:00Z",
  },
  {
    id: "cm-4",
    name: "API Documentation Generator",
    template:
      "Generate OpenAPI 3.0 documentation for the following API endpoints: `{{endpoints}}`. Include request/response schemas, examples, and authentication details for `{{auth_type}}`.",
    tags: ["API", "DOCUMENTATION"],
    authorHandle: "@dev_docs",
    upvotes: 654,
    publishedAt: "2025-02-01T09:00:00Z",
  },
  {
    id: "cm-5",
    name: "Resume Tailor",
    template:
      "Tailor my resume for the role of `{{job_title}}` at `{{company}}`. Highlight relevant experience from: `{{experience}}`. Keep it under {{word_count}} words and use action verbs.",
    tags: ["CAREER", "WRITING"],
    authorHandle: "@career_coach",
    upvotes: 923,
    publishedAt: "2025-01-25T16:00:00Z",
  },
  {
    id: "cm-6",
    name: "Bug Report Analyzer",
    template:
      "Analyze this bug report: `{{bug_description}}`. Suggest root cause hypotheses, reproduction steps, and potential fixes. Consider the stack: `{{tech_stack}}`.",
    tags: ["DEBUGGING", "QA"],
    authorHandle: "@debug_master",
    upvotes: 445,
    publishedAt: "2025-02-05T11:00:00Z",
  },
];
