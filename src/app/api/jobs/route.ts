import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { JobType } from "@prisma/client";

const createJobSchema = z.object({
  companyId: z.string().min(1),
  title: z.string().min(2).max(120),
  description: z.string().min(10).max(5000),
  type: z.nativeEnum(JobType),
  location: z.string().min(2).max(100),
  isRemote: z.boolean().default(false),
  experienceLevel: z.string().min(2).max(50),
  salaryMin: z.number().int().min(0).optional(),
  salaryMax: z.number().int().min(0).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type") as JobType | null;
  const location = searchParams.get("location")?.trim();

  const jobs = await prisma.job.findMany({
    where: {
      deletedAt: null,
      isActive: true,
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
      ...(type ? { type } : {}),
      ...(location ? { location: { contains: location, mode: "insensitive" } } : {}),
    },
    include: { company: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({ jobs });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createJobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const membership = await prisma.companyMember.findUnique({
    where: {
      companyId_userId: {
        companyId: parsed.data.companyId,
        userId: session.user.id,
      },
    },
  });
  if (!membership || !["OWNER", "ADMIN", "RECRUITER"].includes(membership.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const job = await prisma.job.create({
    data: parsed.data,
  });

  return NextResponse.json({ job }, { status: 201 });
}
