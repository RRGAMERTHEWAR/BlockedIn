import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: {
        include: {
          experiences: true,
          educations: true,
          skills: true,
          projects: true,
          certifications: true,
        },
      },
      posts: true,
    },
  });

  return NextResponse.json(user, {
    headers: {
      "Content-Disposition": 'attachment; filename="craftedin-data-export.json"',
    },
  });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { deletedAt: new Date() },
  });

  return NextResponse.json({ deleted: true });
}
