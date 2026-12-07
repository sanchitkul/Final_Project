"use client";

import { useTransition } from "react";
import type { Task } from "@prisma/client";
import { AlertTriangle, Check, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { deleteTask, toggleTaskDone } from "@/lib/actions/tasks";

const PRIORITY_STYLE: Record<Task["priority"], string> = {
  URGENT: "border-danger/60 bg-danger/10 text-danger",
  HIGH: "border-amber-500/40 bg-amber-500/10 text-amber-500",
  MEDIUM: "border-border bg-surface text-muted",
  LOW: "border-border bg-surface text-muted/70",
};

export function TaskList({ tasks }: { tasks: Task[] }) {
  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </ul>
  );
}

function TaskCard({ task }: { task: Task }) {
  const [pending, startTransition] = useTransition();
  const done = task.status === "DONE";
  const overdue = !done && task.dueAt !== null && task.dueAt < new Date();

  return (
    <li
      className={cn(
        "group flex animate-fade-in items-start gap-3 rounded-xl border border-border/70 bg-surface/60 p-3",
        (done || pending) && "opacity-60",
      )}
    >
      <button
        onClick={() => startTransition(() => toggleTaskDone(task.id))}
        aria-label={done ? "Mark as not done" : "Mark as done"}
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
          done ? "border-accent bg-accent text-white" : "border-border hover:border-accent",
        )}
      >
        {done && <Check size={12} />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className={cn("text-sm font-medium", done && "line-through decoration-muted")}>{task.title}</p>
          <span
            className={cn(
              "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
              PRIORITY_STYLE[task.priority],
            )}
          >
            {task.priority}
          </span>
        </div>
        {task.description && <p className="mt-1 text-sm text-muted">{task.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
          {task.dueAt && (
            <span className={cn("inline-flex items-center gap-1", overdue && "text-danger")}>
              {overdue && <AlertTriangle size={11} />}
              {formatDue(task.dueAt)}
            </span>
          )}
          {task.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-bg/60 px-2 py-0.5">
              #{tag}
            </span>
          ))}
          {task.aiNotes && <span className="italic text-accent/80">{task.aiNotes}</span>}
        </div>
      </div>

      <button
        onClick={() => startTransition(() => deleteTask(task.id))}
        aria-label="Delete task"
        className="text-muted opacity-0 hover:text-danger focus:opacity-100 group-hover:opacity-100"
      >
        <Trash2 size={14} />
      </button>
    </li>
  );
}

function formatDue(d: Date) {
  const diff = d.getTime() - Date.now();
  if (Math.abs(diff) < 1000 * 60 * 60 * 24) {
    const hours = Math.round(diff / (1000 * 60 * 60));
    return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(hours, "hour");
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}
