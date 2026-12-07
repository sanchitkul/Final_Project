"use server";

import { revalidatePath } from "next/cache";
import { Priority, Status } from "@prisma/client";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { hasAi } from "@/lib/env";
import { parseTaskFromText } from "@/lib/ai/parse-task";
import { prioritizeTasks } from "@/lib/ai/prioritize";

export async function createTaskFromText(text: string) {
  const session = await requireSession();
  const trimmed = text.trim().slice(0, 500);
  if (!trimmed) throw new Error("Task text is empty.");

  if (!hasAi) {
    await db.task.create({ data: { userId: session.userId, title: trimmed.slice(0, 200) } });
  } else {
    const parsed = await parseTaskFromText(trimmed);
    await db.task.create({
      data: {
        userId: session.userId,
        title: parsed.title,
        description: parsed.description ?? null,
        priority: parsed.priority as Priority,
        dueAt: parsed.dueAt ? new Date(parsed.dueAt) : null,
        tags: parsed.tags,
      },
    });
  }
  revalidatePath("/app");
}

export async function toggleTaskDone(id: string) {
  const session = await requireSession();
  const task = await db.task.findFirst({
    where: { id, userId: session.userId },
    select: { status: true },
  });
  if (!task) return;

  const done = task.status !== Status.DONE;
  await db.task.update({
    where: { id, userId: session.userId },
    data: { status: done ? Status.DONE : Status.TODO, completedAt: done ? new Date() : null },
  });
  revalidatePath("/app");
}

export async function deleteTask(id: string) {
  const session = await requireSession();
  await db.task.deleteMany({ where: { id, userId: session.userId } });
  revalidatePath("/app");
}

export async function prioritizeOpenTasks(): Promise<{ summary: string }> {
  const session = await requireSession();
  if (!hasAi) {
    return { summary: "AI is off. Set ANTHROPIC_API_KEY in .env to turn on the focus coach." };
  }

  const open = await db.task.findMany({
    where: { userId: session.userId, status: { in: [Status.TODO, Status.IN_PROGRESS] } },
  });

  const result = await prioritizeTasks(
    open.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      dueAt: t.dueAt?.toISOString() ?? null,
      status: t.status,
      priority: t.priority,
      tags: t.tags,
    })),
  );

  // Only apply updates for ids we actually sent, scoped to this user.
  const ids = new Set(open.map((t) => t.id));
  await db.$transaction(
    result.items
      .filter((item) => ids.has(item.id))
      .map((item) =>
        db.task.updateMany({
          where: { id: item.id, userId: session.userId },
          data: { priority: item.priority as Priority, aiNotes: item.rationale },
        }),
      ),
  );

  revalidatePath("/app");
  return { summary: result.summary };
}
