import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { CompanyRole } from "@prisma/client";

const createCompanySchema = z.object({
  name: z.string().min(2).max(100),
  tagline: z.string().max(160).optional(),
  about: z.string().max(2000).optional(),
  industry: z.string().min(2).max(80),
  size: z.string().min(1).max(40),
  foundedYear: z.number().int().min(2015).max(2030).optional(),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  discordUrl: z.string().url().optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createCompanySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.name) || "company";
  const existing = await prisma.company.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const company = await prisma.company.create({
    data: {
      slug,
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      about: parsed.data.about,
      industry: parsed.data.industry,
      size: parsed.data.size,
      foundedYear: parsed.data.foundedYear,
      websiteUrl: parsed.data.websiteUrl || null,
      discordUrl: parsed.data.discordUrl || null,
      members: {
        create: {
          userId: session.user.id,
          role: CompanyRole.OWNER,
        },
      },
    },
  });

  return NextResponse.json({ company }, { status: 201 });
}
