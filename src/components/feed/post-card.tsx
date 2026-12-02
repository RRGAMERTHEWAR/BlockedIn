"use client";

import { useState } from "react";
import Link from "next/link";
import { ThumbsUp, MessageSquare, Repeat2, BadgeCheck, Building2 } from "lucide-react";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    author: {
      id: string;
      username: string;
      profile: {
        slug: string;
        displayName: string;
        headline: string | null;
        minecraftVerified: boolean;
      } | null;
    };
    company: { name: string; slug: string } | null;
    _count: { reactions: number; comments: number; reposts: number };
  };
  canInteract: boolean;
}

export function PostCard({ post, canInteract }: PostCardProps) {
  const [reactions, setReactions] = useState(post._count.reactions);
  const [commentsCount, setCommentsCount] = useState(post._count.comments);
  const [reposts, setReposts] = useState(post._count.reposts);
  const [reacted, setReacted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<
    Array<{ id: string; content: string; author: { username: string; profile: { displayName: string } | null } }>
  >([]);

  async function handleReact() {
    if (!canInteract) return;
    const res = await fetch(`/api/posts/${post.id}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "LIKE" }),
    });
    if (res.ok) {
      const data = await res.json();
      setReacted(data.reacted);
      setReactions((c) => (data.reacted ? c + 1 : Math.max(0, c - 1)));
    }
  }

  async function toggleComments() {
    const next = !showComments;
    setShowComments(next);
    if (next && comments.length === 0) {
      const res = await fetch(`/api/posts/${post.id}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments ?? []);
      }
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || !canInteract) return;
    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentText }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => [...prev, data.comment]);
      setCommentsCount((c) => c + 1);
      setCommentText("");
    }
  }

  async function handleRepost() {
    if (!canInteract) return;
    const res = await fetch(`/api/posts/${post.id}/repost`, {
      method: "POST",
    });
    if (res.ok) {
      setReposts((c) => c + 1);
    }
  }

  return (
    <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
            {post.author.profile?.displayName?.[0] ?? post.author.username[0]}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <Link
                href={`/in/${post.author.profile?.slug ?? post.author.id}`}
                className="font-semibold text-sm hover:underline"
              >
                {post.author.profile?.displayName ?? post.author.username}
              </Link>
              {post.author.profile?.minecraftVerified && (
                <BadgeCheck className="h-4 w-4 text-emerald-500" />
              )}
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">
              {post.author.profile?.headline ?? "DemocracyCraft Citizen"}
            </p>
            {post.company && (
              <Link
                href={`/company/${post.company.slug}`}
                className="text-[11px] text-emerald-500 flex items-center gap-1 mt-0.5 hover:underline"
              >
                <Building2 className="h-3 w-3" />
                {post.company.name}
              </Link>
            )}
          </div>
        </div>
      </div>

      <p className="text-sm leading-relaxed whitespace-pre-line">{post.content}</p>

      <div className="pt-2 border-t border-[var(--border)] flex items-center gap-2">
        <button
          type="button"
          onClick={handleReact}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            reacted
              ? "bg-emerald-500/15 text-emerald-400"
              : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          <span>{reactions}</span>
        </button>

        <button
          type="button"
          onClick={toggleComments}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{commentsCount}</span>
        </button>

        <button
          type="button"
          onClick={handleRepost}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
        >
          <Repeat2 className="h-3.5 w-3.5" />
          <span>{reposts}</span>
        </button>
      </div>

      {showComments && (
        <div className="pt-2 space-y-3 border-t border-[var(--border)]">
          {comments.map((c) => (
            <div key={c.id} className="rounded-lg bg-[var(--muted)] p-2.5 text-xs">
              <span className="font-semibold">
                {c.author.profile?.displayName ?? c.author.username}
              </span>
              <p className="mt-0.5 text-[var(--muted-foreground)]">{c.content}</p>
            </div>
          ))}
          {canInteract && (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Reply
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
