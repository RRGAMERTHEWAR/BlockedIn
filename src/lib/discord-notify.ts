export async function sendDiscordNotification(
  discordId: string,
  content: string
): Promise<boolean> {
  const botToken = process.env.DISCORD_BOT_TOKEN?.trim();
  if (!botToken) return false;

  try {
    const dmRes = await fetch("https://discord.com/api/v10/users/@me/channels", {
      method: "POST",
      headers: {
        Authorization: `Bot ${botToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient_id: discordId }),
    });
    if (!dmRes.ok) return false;
    const channel = (await dmRes.json()) as { id: string };

    const msgRes = await fetch(
      `https://discord.com/api/v10/channels/${channel.id}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bot ${botToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      }
    );
    return msgRes.ok;
  } catch {
    return false;
  }
}
