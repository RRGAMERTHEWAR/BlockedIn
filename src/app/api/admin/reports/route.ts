import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ReportStatus } from "@prisma/client";

const resolveReportSchema = z.object({
  reportId: z.string().min(1),
  status: z.nativeEnum(ReportStatus),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (
    !session?.user?.id ||
    !["OWNER", "ADMIN", "MODERATOR"].includes(session.user.systemRole)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = resolveReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const report = await prisma.report.update({
    where: { id: parsed.data.reportId },
    data: { status: parsed.data.status },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.user.id,
      action: `REPORT_${parsed.data.status}`,
      target: `Report:${report.id}`,
    },
  });

  return NextResponse.json({ report });
}
