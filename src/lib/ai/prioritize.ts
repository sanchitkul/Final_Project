import "server-only";
import { z } from "zod";
import { CACHE, MODEL, claude } from "../claude";

export const prioritizationSchema = z.object({
  summary: z.string().max(600),
  items: z.array(
    z.object({
      id: z.string(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
      rationale: z.string().min(1).max(240),
    }),
  ),
});

export type Prioritization = z.infer<typeof prioritizationSchema>;

export type TaskForAi = {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  status: string;
  priority: string;
  tags: string[];
};

const SYSTEM = `You are Tempus, a focus coach. Given a user's open tasks and the current time, reprioritize them.

- URGENT: hard deadline within 24 hours, or explicit urgency. Use it sparingly.
- HIGH: deadline in the next few days, blocking work, or high impact.
- MEDIUM: real work with no immediate pressure.
- LOW: nice-to-haves and errands without a deadline.

Give each task a rationale of 30 words or fewer, and a 1-3 sentence summary of what to focus on next.`;

const tool = {
  name: "emit_prioritization",
  description: "Return reprioritized tasks with rationales and a summary.",
  input_schema: {
    type: "object" as const,
    properties: {
      summary: { type: "string" },
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] },
            rationale: { type: "string" },
          },
          required: ["id", "priority", "rationale"],
        },
      },
    },
    required: ["summary", "items"],
  },
};

export async function prioritizeTasks(tasks: TaskForAi[]): Promise<Prioritization> {
  if (tasks.length === 0) return { summary: "Nothing to prioritize.", items: [] };

  const res = await claude().messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: [{ type: "text", text: SYSTEM, cache_control: CACHE }],
    tools: [tool],
    tool_choice: { type: "tool", name: tool.name },
    messages: [
      {
        role: "user",
        content: `now: ${new Date().toISOString()}\ntasks: ${JSON.stringify(tasks)}`,
      },
    ],
  });

  const block = res.content.find((c) => c.type === "tool_use");
  if (!block || block.type !== "tool_use") throw new Error("Claude did not return a plan.");
  return prioritizationSchema.parse(block.input);
}
