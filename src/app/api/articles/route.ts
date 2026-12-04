import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const articleSchema = z.object({
  title: z.string().min(3).max(160),
  subtitle: z.string().max(240).optional(),
  content: z.string().min(10).max(50000),
  published: z.boolean().default(true),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const slug = `${slugify(parsed.data.title) || "article"}-${Date.now().toString(36)}`;
  const article = await prisma.article.create({
    data: {
      authorId: session.user.id,
      slug,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      content: parsed.data.content,
      published: parsed.data.published,
      publishedAt: parsed.data.published ? new Date() : null,
    },
  });

  return NextResponse.json({ article }, { status: 201 });
}
