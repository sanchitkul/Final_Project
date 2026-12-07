import "server-only";
import { z } from "zod";
import { CACHE, MODEL, claude } from "../claude";

export const parsedTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueAt: z.string().datetime({ offset: true }).nullable().optional(),
  tags: z.array(z.string().min(1).max(30)).max(8).default([]),
});

export type ParsedTask = z.infer<typeof parsedTaskSchema>;

const SYSTEM = `You are Tempus, an assistant that turns one line of natural language into a structured task for a todo app.

Rules:
- "title" is a short imperative phrase (80 chars max). Strip dates and times out of it.
- "dueAt" is an ISO-8601 datetime in UTC when a date or time is implied, otherwise null. Resolve relative phrases ("tomorrow", "next Tuesday 3pm") against the provided "now".
- "priority": URGENT for explicit urgency ("ASAP", "urgent", "right now"); HIGH for deadline-driven or "important" work; LOW for chores, errands, "someday"; otherwise MEDIUM.
- "tags": 0-4 short lowercase labels such as "work", "personal", "email".
- "description": extra detail from the input, or null.`;

const tool = {
  name: "emit_task",
  description: "Return the structured task derived from the user's input.",
  input_schema: {
    type: "object" as const,
    properties: {
      title: { type: "string" },
      description: { type: ["string", "null"] },
      priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] },
      dueAt: { type: ["string", "null"], description: "ISO-8601 datetime in UTC, or null." },
      tags: { type: "array", items: { type: "string" } },
    },
    required: ["title", "priority", "tags"],
  },
};

export async function parseTaskFromText(input: string): Promise<ParsedTask> {
  const res = await claude().messages.create({
    model: MODEL,
    max_tokens: 512,
    system: [{ type: "text", text: SYSTEM, cache_control: CACHE }],
    tools: [tool],
    tool_choice: { type: "tool", name: tool.name },
    messages: [{ role: "user", content: `now: ${new Date().toISOString()}\ninput: ${input}` }],
  });

  const block = res.content.find((c) => c.type === "tool_use");
  if (!block || block.type !== "tool_use") throw new Error("Claude did not return a task.");
  return parsedTaskSchema.parse(block.input);
}
