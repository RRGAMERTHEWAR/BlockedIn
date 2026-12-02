import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

const onboardingSchema = z.object({
  minecraftIgn: z.string().min(3).max(16).regex(/^[a-zA-Z0-9_]+$/),
  headline: z.string().min(3).max(140),
  location: z.string().min(2).max(80),
  roleTitle: z.string().min(2).max(80),
  companyName: z.string().min(2).max(80),
  skills: z.array(z.string().min(1).max(40)).min(1).max(10),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { minecraftIgn, headline, location, roleTitle, companyName, skills } = parsed.data;
  const verificationCode = `DC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const profile = await prisma.profile.update({
    where: { userId: session.user.id },
    data: {
      minecraftIgn,
      verificationCode,
      headline,
      location,
      experiences: {
        create: {
          title: roleTitle,
          companyName,
          location,
          isCurrent: true,
          startDate: new Date(),
        },
      },
      skills: {
        createMany: {
          data: skills.map((name) => ({ name })),
          skipDuplicates: true,
        },
      },
    },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { onboarded: true },
  });

  return NextResponse.json({
    ok: true,
    slug: profile.slug,
    verificationCode,
  });
}
