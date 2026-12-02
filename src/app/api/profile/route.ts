import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(80).optional(),
  headline: z.string().max(140).nullable().optional(),
  bio: z.string().max(2000).nullable().optional(),
  location: z.string().max(80).nullable().optional(),
  pronouns: z.string().max(30).nullable().optional(),
  openToWork: z.boolean().optional(),
  isHiring: z.boolean().optional(),
  isPublic: z.boolean().optional(),
  showEconomyWidget: z.boolean().optional(),
  reportedNetWorth: z.number().int().min(0).nullable().optional(),
  slug: z.string().min(3).max(60).optional(),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = { ...parsed.data };
  if (data.slug) {
    data.slug = slugify(data.slug);
  }

  const updated = await prisma.profile.update({
    where: { userId: session.user.id },
    data,
  });

  return NextResponse.json({ profile: updated });
}
