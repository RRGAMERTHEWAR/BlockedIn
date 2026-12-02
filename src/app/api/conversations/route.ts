import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createConvSchema = z.object({
  participantId: z.string().min(1),
  title: z.string().max(80).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: {
      members: { some: { userId: session.user.id, isArchived: false } },
    },
    include: {
      members: { include: { user: { include: { profile: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ conversations });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createConvSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const conversation = await prisma.conversation.create({
    data: {
      title: parsed.data.title,
      isGroup: false,
      members: {
        create: [
          { userId: session.user.id },
          { userId: parsed.data.participantId },
        ],
      },
    },
  });

  return NextResponse.json({ conversation }, { status: 201 });
}
