"use client";

import { useState, useTransition } from "react";
import { Loader2, Zap } from "lucide-react";
import { prioritizeOpenTasks } from "@/lib/actions/tasks";

export function FocusCoach() {
  const [pending, startTransition] = useTransition();
  const [summary, setSummary] = useState<string | null>(null);

  return (
    <section className="rounded-2xl border border-border/70 bg-gradient-to-br from-accent/10 to-fuchsia-500/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <Zap size={14} className="text-accent" />
            Focus coach
          </h3>
          <p className="mt-0.5 text-xs text-muted">Ask Claude to reprioritize your open tasks and say what to do next.</p>
        </div>
        <button
          onClick={() =>
            startTransition(async () => {
              try {
                setSummary((await prioritizeOpenTasks()).summary);
              } catch {
                setSummary("Couldn't reach Claude just now. Try again in a moment.");
              }
            })
          }
          disabled={pending}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {pending ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} />}
          {pending ? "Thinking…" : "Prioritize"}
        </button>
      </div>
      {summary && <p className="mt-3 animate-fade-in rounded-lg bg-surface/60 px-3 py-2 text-sm">{summary}</p>}
    </section>
  );
}
