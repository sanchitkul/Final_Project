import { describe, expect, it } from "vitest";
import { parsedTaskSchema } from "./parse-task";

describe("parsedTaskSchema", () => {
  it("accepts a minimal task", () => {
    const r = parsedTaskSchema.parse({ title: "Email Sarah", priority: "MEDIUM", tags: [] });
    expect(r.title).toBe("Email Sarah");
    expect(r.dueAt).toBeUndefined();
  });

  it("accepts ISO datetimes", () => {
    const r = parsedTaskSchema.parse({
      title: "Do thing",
      priority: "HIGH",
      dueAt: "2026-05-01T15:00:00.000Z",
      tags: ["work"],
    });
    expect(r.dueAt).toBe("2026-05-01T15:00:00.000Z");
  });

  it("rejects an invalid priority", () => {
    expect(() => parsedTaskSchema.parse({ title: "x", priority: "BOGUS", tags: [] })).toThrow();
  });

  it("caps the tag count", () => {
    const tags = Array.from({ length: 20 }, (_, i) => `t${i}`);
    expect(() => parsedTaskSchema.parse({ title: "x", priority: "LOW", tags })).toThrow();
  });
});
