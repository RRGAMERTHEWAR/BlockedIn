"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { CheckCircle2, Pickaxe, Briefcase, Sparkles } from "lucide-react";

const SUGGESTED_SKILLS = [
  "Urban Planning",
  "Corporate Finance",
  "Redstone Engineering",
  "Constitutional Law",
  "Architecture",
  "Public Administration",
  "Journalism",
  "Retail & Trade",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [minecraftIgn, setMinecraftIgn] = useState("");
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("Reveille, Redmont");
  const [roleTitle, setRoleTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [skills, setSkills] = useState<string[]>(["Retail & Trade"]);
  const [verificationCode, setVerificationCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minecraftIgn,
          headline,
          location,
          roleTitle,
          companyName,
          skills,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to complete onboarding");
        setSubmitting(false);
        return;
      }
      setVerificationCode(data.verificationCode);
      setStep(4);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 pixel-border">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Welcome to BlockedIn</h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              Step {step} of 4 — Set up your DemocracyCraft profile
            </p>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 w-8 rounded-full ${
                  s <= step ? "bg-emerald-500" : "bg-[var(--muted)]"
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-500 font-semibold text-sm">
                <Pickaxe className="h-4 w-4" />
                <span>Link Minecraft Identity</span>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Minecraft IGN (Username)
                </label>
                <input
                  required
                  value={minecraftIgn}
                  onChange={(e) => setMinecraftIgn(e.target.value)}
                  placeholder="e.g. AlexMercerDC"
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Town or Nation in DemocracyCraft
                </label>
                <input
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Reveille, Oakridge, Willow"
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={!minecraftIgn || !location}
                className="w-full rounded-md bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-500 font-semibold text-sm">
                <Briefcase className="h-4 w-4" />
                <span>Your Headline &amp; Current Role</span>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Professional Headline
                </label>
                <input
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Mayor of Oakridge | Real Estate Developer"
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Role Title</label>
                  <input
                    required
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="e.g. Managing Director"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Company / Government Dept
                  </label>
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Redmont Reserve Bank"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 rounded-md border border-[var(--border)] py-2 text-sm font-medium hover:bg-[var(--muted)]"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={!headline || !roleTitle || !companyName}
                  className="w-2/3 rounded-md bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-500 font-semibold text-sm">
                <Sparkles className="h-4 w-4" />
                <span>Pick Your Skills</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_SKILLS.map((skill) => {
                  const selected = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                        selected
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                          : "border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-1/3 rounded-md border border-[var(--border)] py-2 text-sm font-medium hover:bg-[var(--muted)]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting || skills.length === 0}
                  className="w-2/3 rounded-md bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Finish Setup"}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 text-center py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <h2 className="text-lg font-bold">Profile Ready!</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                To verify your Minecraft IGN (<strong>{minecraftIgn}</strong>), type this code in-game or send it to a BlockedIn moderator on Discord:
              </p>
              <div className="mx-auto inline-block rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 font-mono text-sm font-bold text-emerald-400">
                {verificationCode}
              </div>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="block w-full rounded-md bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Go to Feed
              </button>
            </div>
          )}
        </form>
      </div>
    </AppShell>
  );
}
