import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const repostSchema = z.object({
  quote: z.string().max(500).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: postId } = await params;
  const body = await req.json().catch(() => ({}));
  const parsed = repostSchema.safeParse(body);

  const repost = await prisma.repost.create({
    data: {
      userId: session.user.id,
      postId,
      quote: parsed.success ? parsed.data.quote : undefined,
    },
  });

  return NextResponse.json({ repost }, { status: 201 });
}
