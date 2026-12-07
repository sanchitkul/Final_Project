"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { createTaskFromText } from "@/lib/actions/tasks";

const SUGGESTIONS = [
  "Email Sarah about the design review next Tuesday 3pm",
  "Ship the quarterly report by Friday, high priority",
  "Buy groceries this weekend",
];

export function QuickAdd() {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function submit(value: string) {
    if (!value.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        await createTaskFromText(value);
        setText("");
        inputRef.current?.focus();
      } catch {
        setError("Couldn't add that task. Try again.");
      }
    });
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
        className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-sm focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/30"
      >
        <Sparkles size={16} className="shrink-0 text-accent" />
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task in plain English…"
          aria-label="New task"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          disabled={pending}
          autoFocus
        />
        <button
          type="submit"
          disabled={pending || !text.trim()}
          aria-label="Add task"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-white disabled:opacity-40"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
        </button>
      </form>

      {error && <p className="mt-2 text-xs text-danger">{error}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            disabled={pending}
            className="rounded-full border border-border/70 bg-surface/50 px-3 py-1 text-xs text-muted hover:border-accent/60 hover:text-fg disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
