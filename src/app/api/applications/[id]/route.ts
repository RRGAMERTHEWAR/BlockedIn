import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";

const updateStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const app = await prisma.application.findUnique({
    where: { id },
    include: { job: true },
  });
  if (!app) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const membership = await prisma.companyMember.findUnique({
    where: {
      companyId_userId: {
        companyId: app.job.companyId,
        userId: session.user.id,
      },
    },
  });
  if (!membership || !["OWNER", "ADMIN", "RECRUITER"].includes(membership.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.application.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  await prisma.notification.create({
    data: {
      recipientId: app.applicantId,
      actorId: session.user.id,
      type: "JOB_UPDATE",
      title: `Your application for ${app.job.title} moved to ${parsed.data.status}`,
      linkUrl: `/jobs/${app.jobId}`,
    },
  });

  return NextResponse.json({ application: updated });
}
