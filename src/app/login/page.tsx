import { signIn } from "@/lib/auth";
import { CraftedInLogo } from "@/components/layout/app-shell";
import { ShieldAlert, MessageCircle } from "lucide-react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const isNotInGuild = error === "NotInGuild";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--background)]">
      <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl pixel-border">
        <div className="flex flex-col items-center text-center">
          <CraftedInLogo />
          <h1 className="mt-6 text-2xl font-bold tracking-tight">
            {isNotInGuild ? "Join our Discord first" : "Sign in to CraftedIn"}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            {isNotInGuild
              ? "CraftedIn is exclusive to members of the DemocracyCraft Discord server. Join the server and try again!"
              : "The professional network for DemocracyCraft citizens, business owners, and public servants."}
          </p>
        </div>

        {error && !isNotInGuild && (
          <div className="mt-4 flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Authentication failed ({error}). Please try again.</span>
          </div>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("discord", { redirectTo: "/onboarding" });
          }}
          className="mt-6"
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#5865F2] px-4 py-3 text-sm font-semibold text-white hover:bg-[#4752C4] transition-colors cursor-pointer"
          >
            <MessageCircle className="h-5 w-5" />
            Continue with Discord
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--muted-foreground)]">
          Discord OAuth2 is the only login method. Your roles &amp; citizen status sync automatically.
        </p>
      </div>
    </div>
  );
}
