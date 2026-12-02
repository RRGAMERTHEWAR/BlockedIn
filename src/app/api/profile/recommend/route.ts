import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createRecSchema = z.object({
  recipientProfileId: z.string().min(1),
  relationship: z.string().min(2).max(100),
  content: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const authorProfile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });
  if (!authorProfile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = createRecSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const rec = await prisma.recommendation.create({
    data: {
      recipientId: parsed.data.recipientProfileId,
      authorId: authorProfile.id,
      relationship: parsed.data.relationship,
      content: parsed.data.content,
    },
  });

  return NextResponse.json({ recommendation: rec });
}
