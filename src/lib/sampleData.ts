import type { TagRecord, Template } from "./types";

export const sampleTags: TagRecord[] = [
  { id: "tag-content", name: "content", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-blog", name: "blog", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-coding", name: "coding", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-python", name: "python", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-marketing", name: "marketing", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-copywriting", name: "copywriting", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-security", name: "security", createdAt: "2025-09-01T00:00:00Z" },
  { id: "tag-video", name: "video", createdAt: "2025-09-01T00:00:00Z" },
];

export const sampleTemplates: Template[] = [
  {
    id: "tpl-001",
    source: "local",
    name: "Blog Post Generator",
    description:
      "Generate comprehensive blog posts on any topic with configurable tone and length.",
    template: `Act as an expert technical writer specializing in emerging technologies. Your goal is to write a comprehensive blog post about {{topic}}.

# Instructions

The tone of the article should be {{tone}}. Ensure that the complexity is accessible but technical details remain accurate.

# Content Structure

Please cover the following key points in depth:

{{key_points}}

# Constraints

The final output should be approximately {{length}} words long. Use markdown formatting for headers and lists.`,
    variables: [
      {
        key: "topic",
        label: "Topic of the Article",
        type: "text",
        required: true,
        defaultValue: "The Future of AI Hardware",
      },
      {
        key: "tone",
        label: "Tone of Voice",
        type: "select",
        required: true,
        defaultValue: "Professional",
        options: ["Professional", "Casual", "Academic"],
      },
      {
        key: "key_points",
        label: "Key Points to Cover",
        type: "textarea",
        required: false,
        defaultValue:
          "- Neuro-morphic computing\n- Sustainability and power consumption\n- GPU vs NPU evolution",
      },
      {
        key: "length",
        label: "Word Count Target",
        type: "number",
        required: false,
        defaultValue: 800,
      },
    ],
    tagIds: ["tag-content", "tag-blog"],
    category: "Content",
    isFavorite: true,
    createdAt: "2025-12-01T10:00:00Z",
    updatedAt: "2026-02-12T14:45:00Z",
  },
  {
    id: "tpl-002",
    source: "local",
    name: "Python Docstring Pro",
    description: "Generate a PEP-8 compliant Google style docstring for any Python function.",
    template: `Generate a PEP-8 compliant Google style docstring for the function {{function_name}} with the following signature:

{{function_signature}}

focusing on the primary purpose, parameters, return values, and potential exceptions.`,
    variables: [
      { key: "function_name", label: "Function Name", type: "text", required: true },
      { key: "function_signature", label: "Function Signature", type: "textarea", required: true },
    ],
    tagIds: ["tag-coding", "tag-python"],
    category: "Coding",
    isFavorite: true,
    createdAt: "2025-11-15T08:00:00Z",
    updatedAt: "2026-01-20T09:30:00Z",
  },
  {
    id: "tpl-003",
    source: "local",
    name: "SEO Meta Description",
    description: "Write a 155-character meta description for a blog post.",
    template: `Write a 155-character meta description for a blog post titled {{post_title}} focusing on {{primary_keyword}} for {{target_audience}}.`,
    variables: [
      { key: "post_title", label: "Post Title", type: "text", required: true },
      { key: "primary_keyword", label: "Primary Keyword", type: "text", required: true },
      {
        key: "target_audience",
        label: "Target Audience",
        type: "text",
        required: false,
        defaultValue: "general readers",
      },
    ],
    tagIds: ["tag-marketing", "tag-copywriting"],
    category: "Marketing",
    isFavorite: false,
    createdAt: "2025-10-05T14:00:00Z",
    updatedAt: "2026-02-01T11:00:00Z",
  },
  {
    id: "tpl-004",
    source: "local",
    name: "Code Reviewer Expert",
    description: "Act as a code reviewer with configurable seniority and focus areas.",
    template: `Act as a {{seniority}} engineer. Review the following code snippet for security vulnerabilities and {{focus_area}}:

{{code_snippet}}

Provide detailed feedback with specific line references and suggested fixes.`,
    variables: [
      {
        key: "seniority",
        label: "Seniority Level",
        type: "select",
        required: true,
        defaultValue: "Senior",
        options: ["Junior", "Mid-level", "Senior", "Staff", "Principal"],
      },
      {
        key: "focus_area",
        label: "Focus Area",
        type: "text",
        required: false,
        defaultValue: "performance optimizations",
      },
      { key: "code_snippet", label: "Code to Review", type: "textarea", required: true },
    ],
    tagIds: ["tag-coding", "tag-security"],
    category: "Coding",
    isFavorite: false,
    createdAt: "2025-09-20T16:00:00Z",
    updatedAt: "2026-01-15T08:00:00Z",
  },
  {
    id: "tpl-005",
    source: "local",
    name: "Video Script Outline",
    description: "Create a 5-minute video script outline for YouTube tutorials.",
    template: `Create a 5-minute video script outline for a YouTube tutorial about {{topic}} targeting {{audience_level}} viewers.

Include:
- Hook (first 15 seconds)
- Introduction
- 3-4 main sections
- Call to action
- Outro

Tone: {{tone}}`,
    variables: [
      { key: "topic", label: "Video Topic", type: "text", required: true },
      {
        key: "audience_level",
        label: "Audience Level",
        type: "select",
        required: true,
        defaultValue: "Intermediate",
        options: ["Beginner", "Intermediate", "Advanced"],
      },
      {
        key: "tone",
        label: "Tone",
        type: "select",
        required: false,
        defaultValue: "Engaging",
        options: ["Engaging", "Professional", "Casual", "Educational"],
      },
    ],
    tagIds: ["tag-content", "tag-video"],
    category: "Content",
    isFavorite: true,
    createdAt: "2025-11-10T12:00:00Z",
    updatedAt: "2026-02-05T10:00:00Z",
  },
];
