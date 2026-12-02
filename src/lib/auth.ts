import NextAuth, { type DefaultSession } from "next-auth";
import Discord from "next-auth/providers/discord";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      discordId: string;
      onboarded: boolean;
      systemRole: string;
      profileSlug?: string;
    } & DefaultSession["user"];
  }
}

interface DiscordGuild {
  id: string;
  name: string;
}

interface DiscordGuildMember {
  roles: string[];
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "database",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Discord({
      clientId: process.env.AUTH_DISCORD_ID,
      clientSecret: process.env.AUTH_DISCORD_SECRET,
      authorization: {
        params: {
          scope: "identify email guilds guilds.members.read",
        },
      },
      profile(profile) {
        const avatarUrl = profile.avatar
          ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
          : `https://cdn.discordapp.com/embed/avatars/${Number(profile.discriminator ?? 0) % 5}.png`;
        const bannerUrl = profile.banner
          ? `https://cdn.discordapp.com/banners/${profile.id}/${profile.banner}.png?size=1024`
          : null;

        return {
          id: profile.id,
          discordId: profile.id,
          username: profile.username,
          globalName: profile.global_name ?? profile.username,
          name: profile.global_name ?? profile.username,
          email: profile.email,
          image: avatarUrl,
          banner: bannerUrl,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "discord" || !account.access_token) {
        return false;
      }

      const guildId = process.env.DISCORD_GUILD_ID?.trim();
      if (guildId) {
        try {
          const guildsRes = await fetch("https://discord.com/api/v10/users/@me/guilds", {
            headers: { Authorization: `Bearer ${account.access_token}` },
          });
          if (!guildsRes.ok) return "/login?error=GuildCheckFailed";

          const guilds = (await guildsRes.json()) as DiscordGuild[];
          const inGuild = guilds.some((g) => g.id === guildId);
          if (!inGuild) {
            return "/login?error=NotInGuild";
          }

          // Sync Discord roles from the guild into DiscordRoleBadge
          const memberRes = await fetch(
            `https://discord.com/api/v10/users/@me/guilds/${guildId}/member`,
            { headers: { Authorization: `Bearer ${account.access_token}` } }
          );
          if (memberRes.ok && user.id) {
            const member = (await memberRes.json()) as DiscordGuildMember;
            const roleIds = member.roles ?? [];
            await prisma.discordRoleBadge.deleteMany({ where: { userId: user.id } });
            if (roleIds.length > 0) {
              await prisma.discordRoleBadge.createMany({
                data: roleIds.map((roleId) => ({
                  userId: user.id!,
                  roleId,
                  roleName: `Role ${roleId.slice(-4)}`,
                })),
                skipDuplicates: true,
              });
            }
          }
        } catch {
          return "/login?error=GuildCheckFailed";
        }
      }

      // Ensure Profile exists for user
      if (user.id && profile) {
        const discordUsername = (profile as { username?: string }).username ?? user.name ?? "citizen";
        const existingProfile = await prisma.profile.findUnique({
          where: { userId: user.id },
        });
        if (!existingProfile) {
          const baseSlug = slugify(discordUsername) || "citizen";
          const uniqueSlug = `${baseSlug}-${user.id.slice(-4)}`;
          await prisma.profile.create({
            data: {
              userId: user.id,
              slug: uniqueSlug,
              displayName: user.name ?? discordUsername,
              avatarUrl: user.image,
            },
          });
        }
      }

      return true;
    },
    async session({ session, user }) {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          discordId: true,
          onboarded: true,
          systemRole: true,
          profile: { select: { slug: true } },
        },
      });

      if (dbUser) {
        session.user.id = dbUser.id;
        session.user.discordId = dbUser.discordId;
        session.user.onboarded = dbUser.onboarded;
        session.user.systemRole = dbUser.systemRole;
        session.user.profileSlug = dbUser.profile?.slug;
      }

      return session;
    },
  },
});
