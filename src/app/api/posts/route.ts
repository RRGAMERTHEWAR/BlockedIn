import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createPostSchema = z.object({
  content: z.string().min(1).max(3000),
  companyId: z.string().optional(),
  groupId: z.string().optional(),
  poll: z
    .object({
      question: z.string().min(3).max(200),
      options: z.array(z.string().min(1).max(80)).min(2).max(4),
      days: z.number().int().min(1).max(14).default(3),
    })
    .optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sort = searchParams.get("sort") === "top" ? "top" : "recent";
  const cursor = searchParams.get("cursor");

  const posts = await prisma.post.findMany({
    where: { deletedAt: null },
    take: 15,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy:
      sort === "top"
        ? [{ reactions: { _count: "desc" } }, { createdAt: "desc" }]
        : [{ createdAt: "desc" }],
    include: {
      author: { include: { profile: true } },
      company: true,
      poll: { include: { votes: true } },
      _count: { select: { reactions: true, comments: true, reposts: true } },
    },
  });

  return NextResponse.json({
    posts,
    nextCursor: posts.length === 15 ? posts[posts.length - 1]?.id : null,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const hashtags = Array.from(
    new Set(
      (parsed.data.content.match(/#([a-zA-Z0-9_]+)/g) ?? []).map((t) =>
        t.slice(1)
      )
    )
  );

  const post = await prisma.post.create({
    data: {
      authorId: session.user.id,
      companyId: parsed.data.companyId,
      groupId: parsed.data.groupId,
      content: parsed.data.content,
      hashtags,
      ...(parsed.data.poll
        ? {
            poll: {
              create: {
                question: parsed.data.poll.question,
                options: parsed.data.poll.options.map((label, idx) => ({
                  id: `opt-${idx + 1}`,
                  label,
                })),
                expiresAt: new Date(
                  Date.now() + parsed.data.poll.days * 86400 * 1000
                ),
              },
            },
          }
        : {}),
    },
    include: {
      author: { include: { profile: true } },
      company: true,
      poll: true,
      _count: { select: { reactions: true, comments: true, reposts: true } },
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}
