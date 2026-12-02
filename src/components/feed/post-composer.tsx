"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, BarChart2 } from "lucide-react";

export function PostComposer() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = { content };
      if (showPoll && pollQuestion.trim() && pollOptions.every((o) => o.trim())) {
        payload.poll = {
          question: pollQuestion,
          options: pollOptions,
          days: 3,
        };
      }

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setContent("");
        setShowPoll(false);
        setPollQuestion("");
        setPollOptions(["", ""]);
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border space-y-3"
    >
      <textarea
        rows={3}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share an update, job opening, or town announcement... Use #hashtags"
        className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
      />

      {showPoll && (
        <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--muted)] p-3">
          <input
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
            placeholder="Poll question..."
            className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none"
          />
          {pollOptions.map((opt, idx) => (
            <input
              key={idx}
              value={opt}
              onChange={(e) => {
                const next = [...pollOptions];
                next[idx] = e.target.value;
                setPollOptions(next);
              }}
              placeholder={`Option ${idx + 1}`}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none"
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowPoll((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
        >
          <BarChart2 className="h-4 w-4 text-emerald-500" />
          <span>{showPoll ? "Remove Poll" : "Add Poll"}</span>
        </button>

        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? "Posting..." : "Post"}</span>
        </button>
      </div>
    </form>
  );
}
