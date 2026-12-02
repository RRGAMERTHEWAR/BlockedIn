import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const connectSchema = z.object({
  targetUserId: z.string().min(1),
  note: z.string().max(300).optional(),
});

const respondSchema = z.object({
  connectionId: z.string().min(1),
  action: z.enum(["ACCEPT", "IGNORE"]),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = connectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  if (parsed.data.targetUserId === session.user.id) {
    return NextResponse.json({ error: "Cannot connect with yourself" }, { status: 400 });
  }

  const connection = await prisma.connection.upsert({
    where: {
      requesterId_addresseeId: {
        requesterId: session.user.id,
        addresseeId: parsed.data.targetUserId,
      },
    },
    update: { status: "PENDING", note: parsed.data.note },
    create: {
      requesterId: session.user.id,
      addresseeId: parsed.data.targetUserId,
      note: parsed.data.note,
    },
  });

  await prisma.notification.create({
    data: {
      recipientId: parsed.data.targetUserId,
      actorId: session.user.id,
      type: "CONNECTION_REQUEST",
      title: `${session.user.name ?? "Someone"} sent you a connection request`,
      linkUrl: "/network",
    },
  });

  return NextResponse.json({ connection });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = respondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const conn = await prisma.connection.findUnique({
    where: { id: parsed.data.connectionId },
  });
  if (!conn || conn.addresseeId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await prisma.connection.update({
    where: { id: conn.id },
    data: {
      status: parsed.data.action === "ACCEPT" ? "ACCEPTED" : "IGNORED",
    },
  });

  if (parsed.data.action === "ACCEPT") {
    await prisma.notification.create({
      data: {
        recipientId: conn.requesterId,
        actorId: session.user.id,
        type: "CONNECTION_ACCEPTED",
        title: `${session.user.name ?? "Someone"} accepted your connection request`,
        linkUrl: `/in/${session.user.profileSlug ?? "me"}`,
      },
    });
  }

  return NextResponse.json({ connection: updated });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const connectionId = searchParams.get("id");
  if (!connectionId) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await prisma.connection.deleteMany({
    where: {
      id: connectionId,
      OR: [{ requesterId: session.user.id }, { addresseeId: session.user.id }],
    },
  });

  return NextResponse.json({ ok: true });
}
