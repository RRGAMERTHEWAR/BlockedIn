import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const endorseSchema = z.object({
  skillId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = endorseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid skillId" }, { status: 400 });
  }

  const existing = await prisma.endorsement.findUnique({
    where: {
      skillId_endorserId: {
        skillId: parsed.data.skillId,
        endorserId: session.user.id,
      },
    },
  });

  if (existing) {
    await prisma.endorsement.delete({ where: { id: existing.id } });
    return NextResponse.json({ endorsed: false });
  }

  await prisma.endorsement.create({
    data: {
      skillId: parsed.data.skillId,
      endorserId: session.user.id,
    },
  });

  return NextResponse.json({ endorsed: true });
}
