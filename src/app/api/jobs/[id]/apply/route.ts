import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const applySchema = z.object({
  coverNote: z.string().max(2000).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: jobId } = await params;
  const body = await req.json().catch(() => ({}));
  const parsed = applySchema.safeParse(body);

  const application = await prisma.application.upsert({
    where: {
      jobId_applicantId: { jobId, applicantId: session.user.id },
    },
    update: {
      coverNote: parsed.success ? parsed.data.coverNote : undefined,
    },
    create: {
      jobId,
      applicantId: session.user.id,
      coverNote: parsed.success ? parsed.data.coverNote : undefined,
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
