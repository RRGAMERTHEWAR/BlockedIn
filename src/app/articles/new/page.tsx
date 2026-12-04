"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { AppShell } from "@/components/layout/app-shell";
import { FileText } from "lucide-react";

export default function NewArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit],
    content: "<p>Write your DemocracyCraft article here...</p>",
    immediatelyRender: false,
  });

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!editor || !title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle: subtitle || undefined,
          content: editor.getHTML(),
          published: true,
        }),
      });
      if (res.ok) {
        router.push("/articles");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <form
        onSubmit={handlePublish}
        className="mx-auto max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-4"
      >
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-emerald-500" />
          <h1 className="text-xl font-bold">Write an Article</h1>
        </div>

        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article Title"
          className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-base font-bold outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <input
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Subtitle (optional)"
          className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-sm outline-none"
        />

        <div className="min-h-[240px] rounded-md border border-[var(--border)] bg-[var(--background)] p-4 prose prose-invert max-w-none text-sm">
          <EditorContent editor={editor} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {submitting ? "Publishing..." : "Publish Article"}
        </button>
      </form>
    </AppShell>
  );
}
