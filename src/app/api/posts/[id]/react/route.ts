import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reactSchema = z.object({
  type: z.enum(["LIKE", "CELEBRATE", "SUPPORT", "INSIGHTFUL", "FUNNY"]),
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
  const body = await req.json();
  const parsed = reactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });
  }

  const existing = await prisma.reaction.findUnique({
    where: { userId_postId: { userId: session.user.id, postId } },
  });

  if (existing && existing.type === parsed.data.type) {
    await prisma.reaction.delete({ where: { id: existing.id } });
    return NextResponse.json({ reacted: false, type: null });
  }

  await prisma.reaction.upsert({
    where: { userId_postId: { userId: session.user.id, postId } },
    update: { type: parsed.data.type },
    create: {
      userId: session.user.id,
      postId,
      type: parsed.data.type,
    },
  });

  return NextResponse.json({ reacted: true, type: parsed.data.type });
}
