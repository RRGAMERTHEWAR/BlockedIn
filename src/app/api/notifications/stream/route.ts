import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const userId = session.user.id;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      const pushCounts = async () => {
        const [unreadNotifications, unreadMessages] = await Promise.all([
          prisma.notification.count({
            where: { recipientId: userId, isRead: false },
          }),
          prisma.conversationMember.count({
            where: {
              userId,
              isArchived: false,
              conversation: {
                messages: {
                  some: {
                    senderId: { not: userId },
                    deletedAt: null,
                  },
                },
              },
            },
          }),
        ]);
        sendEvent("counts", { unreadNotifications, unreadMessages });
      };

      await pushCounts();
      const interval = setInterval(() => {
        pushCounts().catch(() => {});
      }, 5000);

      req.signal.addEventListener("abort", () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
