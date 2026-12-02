"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { MessageSquare, Send } from "lucide-react";

interface Conversation {
  id: string;
  title: string | null;
  members: Array<{
    userId: string;
    user: { username: string; profile: { displayName: string } | null };
  }>;
  messages: Array<{ content: string }>;
}

interface ChatMessage {
  id: string;
  content: string;
  sender: { username: string; profile: { displayName: string } | null };
}

export default function MessagingPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => (r.ok ? r.json() : { conversations: [] }))
      .then((d) => {
        setConversations(d.conversations ?? []);
        if (d.conversations?.[0]?.id) {
          setActiveId(d.conversations[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!activeId) return;
    fetch(`/api/conversations/${activeId}/messages`)
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((d) => setMessages(d.messages ?? []));
  }, [activeId]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !text.trim()) return;
    const res = await fetch(`/api/conversations/${activeId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
      setText("");
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl rounded-xl border border-[var(--border)] bg-[var(--card)] pixel-border overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
        <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-[var(--border)] p-4 space-y-3">
          <h1 className="font-bold text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-emerald-500" />
            Messaging
          </h1>
          {conversations.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">
              No conversations yet. Connect with citizens to start chatting!
            </p>
          ) : (
            <div className="space-y-1.5">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={`w-full text-left rounded-lg p-3 text-xs transition-colors ${
                    activeId === c.id
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "hover:bg-[var(--muted)]"
                  }`}
                >
                  <p className="font-semibold">
                    {c.title ??
                      c.members
                        .map((m) => m.user.profile?.displayName ?? m.user.username)
                        .join(", ")}
                  </p>
                  {c.messages[0] && (
                    <p className="text-[var(--muted-foreground)] truncate mt-0.5">
                      {c.messages[0].content}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}
        </aside>

        <section className="md:col-span-8 flex flex-col justify-between p-4">
          <div className="space-y-3 overflow-y-auto max-h-[400px]">
            {messages.map((m) => (
              <div key={m.id} className="rounded-lg bg-[var(--muted)] p-3 text-xs">
                <p className="font-semibold">
                  {m.sender.profile?.displayName ?? m.sender.username}
                </p>
                <p className="mt-1 text-[var(--foreground)]">{m.content}</p>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="mt-4 flex gap-2 pt-3 border-t border-[var(--border)]">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={!activeId || !text.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
