import { redirect } from "next/navigation";
import { Status } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { QuickAdd } from "@/components/QuickAdd";
import { TaskList } from "@/components/TaskList";
import { FocusCoach } from "@/components/FocusCoach";

export const dynamic = "force-dynamic";

const RANK = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 } as const;

export default async function TasksPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const tasks = await db.task.findMany({
    where: { userId: session.userId, status: { not: Status.ARCHIVED } },
    orderBy: { createdAt: "desc" },
  });

  const open = tasks
    .filter((t) => t.status !== Status.DONE)
    .sort(
      (a, b) =>
        RANK[a.priority] - RANK[b.priority] ||
        (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity),
    );
  const done = tasks.filter((t) => t.status === Status.DONE).slice(0, 10);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">Your queue</h1>
        <p className="mt-1 text-sm text-muted">Type what you need to do. Tempus figures out the rest.</p>
        <div className="mt-5">
          <QuickAdd />
        </div>
      </section>

      {open.length > 0 && <FocusCoach />}

      <section>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">Open · {open.length}</h2>
        {open.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-sm text-muted">
            Inbox zero. Add a task above to get started.
          </div>
        ) : (
          <TaskList tasks={open} />
        )}
      </section>

      {done.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">Recently done</h2>
          <TaskList tasks={done} />
        </section>
      )}
    </div>
  );
}
