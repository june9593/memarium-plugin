import { describe, it, expect } from "vitest";
import { entityKey, emptyEntityIndex, type EntityPage } from "../../src/entity/types.js";

const page: EntityPage = {
  id: "entity/code-memvc/source-adapter",
  kind: "symbol",
  scope: "project:code-memvc",
  project: "code-memvc",
  title: "SourceAdapter",
  aliases: ["source adapter"],
  sourceMemoryIds: [],
  sourceSessions: [],
  sourceFiles: ["src/sources/base.ts"],
  relatedEntities: [],
  path: "memory/entities/code-memvc/source-adapter.md",
  createdAt: "2026-06-09",
  updatedAt: "2026-06-09",
};

describe("entityKey", () => {
  it("returns the entity id", () => {
    expect(entityKey(page)).toBe("entity/code-memvc/source-adapter");
  });
});

describe("emptyEntityIndex", () => {
  it("returns version:1 with no entries", () => {
    const idx = emptyEntityIndex();
    expect(idx.version).toBe(1);
    expect(idx.entries).toEqual({});
  });
});
