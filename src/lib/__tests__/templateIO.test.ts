import { describe, it, expect, vi, beforeEach } from "vitest";
import { importTemplatesFromJSON } from "../templateIO";
import type { TagRecord } from "../types";

// Mock crypto.randomUUID
beforeEach(() => {
  let counter = 0;
  vi.spyOn(crypto, "randomUUID").mockImplementation(
    () => `uuid-${++counter}` as `${string}-${string}-${string}-${string}-${string}`,
  );
});

const existingTags: TagRecord[] = [
  { id: "tag-1", name: "coding", createdAt: "2025-01-01T00:00:00Z" },
  { id: "tag-2", name: "marketing", createdAt: "2025-01-01T00:00:00Z" },
];

function makeFile(content: string): File {
  return new File([content], "test.json", { type: "application/json" });
}

describe("importTemplatesFromJSON", () => {
  it("imports a valid single template", async () => {
    const payload = {
      version: 1,
      tags: [],
      templates: [
        {
          id: "old-id",
          source: "local",
          name: "Test Template",
          template: "Hello {{name}}",
          variables: [{ key: "name", label: "Name", type: "text", required: true }],
          tagIds: [],
          isFavorite: false,
          createdAt: "2025-01-01T00:00:00Z",
          updatedAt: "2025-01-01T00:00:00Z",
        },
      ],
    };

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), []);
    expect(result.templates).toHaveLength(1);
    expect(result.templates[0].name).toBe("Test Template");
    expect(result.templates[0].id).not.toBe("old-id"); // New UUID assigned
    expect(result.templates[0].source).toBe("local");
  });

  it("assigns new UUIDs to imported templates", async () => {
    const payload = {
      version: 1,
      tags: [],
      templates: [{ id: "original-id", name: "T1", template: "{{x}}", variables: [], tagIds: [] }],
    };

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), []);
    expect(result.templates[0].id).toBe("uuid-1");
  });

  it("merges imported tags with existing by name", async () => {
    const payload = {
      version: 1,
      tags: [{ id: "imported-tag-1", name: "coding", createdAt: "2025-01-01T00:00:00Z" }],
      templates: [
        { id: "tpl-1", name: "T", template: "x", variables: [], tagIds: ["imported-tag-1"] },
      ],
    };

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), existingTags);
    // Tag matched by name: imported-tag-1 → tag-1
    expect(result.templates[0].tagIds).toEqual(["tag-1"]);
    expect(result.tags).toHaveLength(0); // No new tags needed
  });

  it("creates new tags for unmatched imports", async () => {
    const payload = {
      version: 1,
      tags: [{ id: "new-tag", name: "ai", createdAt: "2025-06-01T00:00:00Z" }],
      templates: [{ id: "tpl-1", name: "T", template: "x", variables: [], tagIds: ["new-tag"] }],
    };

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), existingTags);
    expect(result.templates[0].tagIds).toEqual(["new-tag"]);
    expect(result.tags).toHaveLength(1);
    expect(result.tags[0].name).toBe("ai");
  });

  it("imports globalUserVariables when present", async () => {
    const payload = {
      version: 1,
      tags: [],
      templates: [{ id: "t", name: "T", template: "x", variables: [], tagIds: [] }],
      globalUserVariables: { default_tone: "Professional" },
    };

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), []);
    expect(result.globalUserVariables).toEqual({ default_tone: "Professional" });
  });

  it("returns undefined globalUserVariables when not present", async () => {
    const payload = {
      version: 1,
      tags: [],
      templates: [{ id: "t", name: "T", template: "x", variables: [], tagIds: [] }],
    };

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), []);
    expect(result.globalUserVariables).toBeUndefined();
  });

  it("rejects invalid JSON", async () => {
    await expect(importTemplatesFromJSON(makeFile("not json"), [])).rejects.toThrow(
      "Invalid JSON file",
    );
  });

  it("rejects empty templates array", async () => {
    const payload = { version: 1, tags: [], templates: [] };
    await expect(importTemplatesFromJSON(makeFile(JSON.stringify(payload)), [])).rejects.toThrow(
      "Invalid format",
    );
  });

  it("handles plain array format (no wrapper object)", async () => {
    const payload = [{ id: "t", name: "T", template: "x", variables: [], tagIds: [] }];

    const result = await importTemplatesFromJSON(makeFile(JSON.stringify(payload)), []);
    expect(result.templates).toHaveLength(1);
  });
});
