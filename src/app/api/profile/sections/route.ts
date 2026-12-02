import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const sectionSchema = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("experience"),
    title: z.string().min(2).max(100),
    companyName: z.string().min(2).max(100),
    location: z.string().max(80).optional(),
    isGovRole: z.boolean().optional(),
    isCurrent: z.boolean().optional(),
    startDate: z.string(),
    endDate: z.string().optional(),
    description: z.string().max(1500).optional(),
  }),
  z.object({
    section: z.literal("education"),
    institution: z.string().min(2).max(100),
    degree: z.string().max(100).optional(),
    field: z.string().max(100).optional(),
    startDate: z.string(),
    endDate: z.string().optional(),
  }),
  z.object({
    section: z.literal("skill"),
    name: z.string().min(1).max(50),
  }),
  z.object({
    section: z.literal("project"),
    title: z.string().min(2).max(100),
    description: z.string().max(1000).optional(),
    url: z.string().url().optional().or(z.literal("")),
  }),
  z.object({
    section: z.literal("certification"),
    name: z.string().min(2).max(100),
    issuer: z.string().min(2).max(100),
    credentialId: z.string().max(80).optional(),
    issueDate: z.string(),
  }),
]);

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = sectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.section === "experience") {
    const item = await prisma.experience.create({
      data: {
        profileId: profile.id,
        title: d.title,
        companyName: d.companyName,
        location: d.location,
        isGovRole: d.isGovRole ?? false,
        isCurrent: d.isCurrent ?? false,
        startDate: new Date(d.startDate),
        endDate: d.endDate ? new Date(d.endDate) : null,
        description: d.description,
      },
    });
    return NextResponse.json({ item });
  }

  if (d.section === "education") {
    const item = await prisma.education.create({
      data: {
        profileId: profile.id,
        institution: d.institution,
        degree: d.degree,
        field: d.field,
        startDate: new Date(d.startDate),
        endDate: d.endDate ? new Date(d.endDate) : null,
      },
    });
    return NextResponse.json({ item });
  }

  if (d.section === "skill") {
    const item = await prisma.skill.upsert({
      where: { profileId_name: { profileId: profile.id, name: d.name } },
      update: {},
      create: { profileId: profile.id, name: d.name },
    });
    return NextResponse.json({ item });
  }

  if (d.section === "project") {
    const item = await prisma.project.create({
      data: {
        profileId: profile.id,
        title: d.title,
        description: d.description,
        url: d.url || null,
      },
    });
    return NextResponse.json({ item });
  }

  const item = await prisma.certification.create({
    data: {
      profileId: profile.id,
      name: d.name,
      issuer: d.issuer,
      credentialId: d.credentialId,
      issueDate: new Date(d.issueDate),
    },
  });
  return NextResponse.json({ item });
}
