import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  if (!q) {
    return NextResponse.json({
      people: [],
      companies: [],
      jobs: [],
      posts: [],
      groups: [],
      events: [],
    });
  }

  const [people, companies, jobs, posts, groups, events] = await Promise.all([
    prisma.profile.findMany({
      where: {
        isPublic: true,
        OR: [
          { displayName: { contains: q, mode: "insensitive" } },
          { headline: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
          { minecraftIgn: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 6,
    }),
    prisma.company.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { industry: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 6,
    }),
    prisma.job.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
        ],
      },
      include: { company: true },
      take: 6,
    }),
    prisma.post.findMany({
      where: {
        deletedAt: null,
        content: { contains: q, mode: "insensitive" },
      },
      include: { author: { include: { profile: true } } },
      take: 6,
    }),
    prisma.group.findMany({
      where: {
        deletedAt: null,
        name: { contains: q, mode: "insensitive" },
      },
      take: 4,
    }),
    prisma.event.findMany({
      where: {
        deletedAt: null,
        title: { contains: q, mode: "insensitive" },
      },
      take: 4,
    }),
  ]);

  return NextResponse.json({ people, companies, jobs, posts, groups, events });
}
