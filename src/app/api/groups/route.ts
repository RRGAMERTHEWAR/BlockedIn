import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { GroupPrivacy, GroupRole } from "@prisma/client";

const createGroupSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().min(5).max(1500),
  privacy: z.nativeEnum(GroupPrivacy).default(GroupPrivacy.PUBLIC),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const baseSlug = slugify(parsed.data.name) || "group";
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  const group = await prisma.group.create({
    data: {
      slug,
      name: parsed.data.name,
      description: parsed.data.description,
      privacy: parsed.data.privacy,
      members: {
        create: { userId: session.user.id, role: GroupRole.OWNER },
      },
    },
  });

  return NextResponse.json({ group }, { status: 201 });
}
