import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { calculateProfileCompleteness } from "@/lib/profile";
import {
  ConnectFollowButtons,
  EndorseSkillButton,
} from "@/components/profile/profile-actions";
import { EditProfileModal } from "@/components/profile/edit-profile-modal";
import {
  BadgeCheck,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  FolderGit2,
  Coins,
  Eye,
} from "lucide-react";


export default async function ProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const profile = await prisma.profile.findUnique({
    where: { slug },
    include: {
      user: {
        include: {
          discordRoleBadges: true,
        },
      },
      experiences: { orderBy: { startDate: "desc" } },
      educations: { orderBy: { startDate: "desc" } },
      skills: {
        include: {
          endorsements: true,
        },
      },
      projects: { orderBy: { createdAt: "desc" } },
      certifications: { orderBy: { issueDate: "desc" } },
      recommendations: {
        where: { isApproved: true },
        include: { author: true },
      },
      _count: { select: { profileViews: true } },
    },
  });

  if (!profile) {
    notFound();
  }

  const isOwner = session?.user?.id === profile.userId;

  if (!profile.isPublic && !isOwner) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center pixel-border">
          <h1 className="text-lg font-bold">Private Profile</h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            This citizen has set their BlockedIn profile to private.
          </p>
        </div>
      </AppShell>
    );
  }

  // Record profile view if viewer is different
  if (session?.user?.id && !isOwner) {
    await prisma.profileView.create({
      data: {
        profileId: profile.id,
        viewerId: session.user.id,
      },
    });
  }

  let isConnected = false;
  let isPending = false;
  let isFollowing = false;

  if (session?.user?.id && !isOwner) {
    const [conn, follow] = await Promise.all([
      prisma.connection.findFirst({
        where: {
          OR: [
            { requesterId: session.user.id, addresseeId: profile.userId },
            { requesterId: profile.userId, addresseeId: session.user.id },
          ],
        },
      }),
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: session.user.id,
            followingId: profile.userId,
          },
        },
      }),
    ]);
    isConnected = conn?.status === "ACCEPTED";
    isPending = conn?.status === "PENDING";
    isFollowing = Boolean(follow);
  }

  const completeness = calculateProfileCompleteness({
    headline: profile.headline,
    bio: profile.bio,
    location: profile.location,
    minecraftIgn: profile.minecraftIgn,
    experienceCount: profile.experiences.length,
    educationCount: profile.educations.length,
    skillCount: profile.skills.length,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header Card */}
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden pixel-border">
          <div className="h-32 sm:h-44 bg-gradient-to-r from-emerald-900 via-emerald-700 to-slate-800" />
          <div className="p-6 -mt-14 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="h-24 w-24 rounded-2xl border-4 border-[var(--card)] bg-[var(--muted)] flex items-center justify-center text-3xl font-bold text-emerald-500 shadow-md">
                {profile.displayName[0]}
              </div>
              {isOwner ? (
                <EditProfileModal initial={profile} />
              ) : (
                session?.user && (
                  <ConnectFollowButtons
                    targetUserId={profile.userId}
                    initialConnected={isConnected}
                    initialPending={isPending}
                    initialFollowing={isFollowing}
                  />
                )
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                {profile.minecraftVerified && (
                  <BadgeCheck className="h-5 w-5 text-emerald-500" />
                )}
                {profile.pronouns && (
                  <span className="text-xs text-[var(--muted-foreground)]">
                    ({profile.pronouns})
                  </span>
                )}
                {profile.openToWork && (
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                    Open to Work
                  </span>
                )}
                {profile.isHiring && (
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-400">
                    Hiring
                  </span>
                )}
              </div>

              {profile.headline && (
                <p className="mt-1 text-sm text-[var(--foreground)]">
                  {profile.headline}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {profile.location}
                  </span>
                )}
                {profile.minecraftIgn && (
                  <span className="font-mono">IGN: {profile.minecraftIgn}</span>
                )}
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {profile._count.profileViews} profile views
                </span>
              </div>

              {profile.user.discordRoleBadges.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {profile.user.discordRoleBadges.map((badge) => (
                    <span
                      key={badge.id}
                      className="rounded-md border border-[var(--border)] bg-[var(--muted)] px-2 py-0.5 text-[11px] font-medium"
                    >
                      {badge.roleName}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Completeness & Economy Widget */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {isOwner && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Profile Completeness</span>
                <span className="text-emerald-500">{completeness}%</span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-[var(--muted)] overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>
          )}

          {profile.showEconomyWidget && profile.reportedNetWorth !== null && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Coins className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    DemocracyCraft Economy
                  </p>
                  <p className="text-sm font-bold">
                    {formatCurrency(profile.reportedNetWorth)}
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Self-reported
              </span>
            </div>
          )}
        </div>

        {/* About */}
        {profile.bio && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-2">
            <h2 className="text-base font-bold">About</h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-[var(--muted-foreground)]">
              {profile.bio}
            </p>
          </section>
        )}

        {/* Experience */}
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-emerald-500" />
            <h2 className="text-base font-bold">Experience</h2>
          </div>
          {profile.experiences.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No experience listed yet.</p>
          ) : (
            <div className="space-y-4">
              {profile.experiences.map((exp) => (
                <div key={exp.id} className="border-l-2 border-emerald-500/40 pl-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{exp.title}</h3>
                    {exp.isGovRole && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Government
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {exp.companyName} {exp.location ? `• ${exp.location}` : ""}
                  </p>
                  {exp.description && (
                    <p className="text-xs text-[var(--muted-foreground)] pt-1">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Skills & Endorsements */}
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-4">
          <h2 className="text-base font-bold">Skills &amp; Endorsements</h2>
          {profile.skills.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No skills added yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.skills.map((skill) => {
                const endorsed = Boolean(
                  session?.user?.id &&
                    skill.endorsements.some((e) => e.endorserId === session.user.id)
                );
                return (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3"
                  >
                    <span className="text-sm font-medium">{skill.name}</span>
                    {session?.user && !isOwner ? (
                      <EndorseSkillButton
                        skillId={skill.id}
                        initialCount={skill.endorsements.length}
                        initialEndorsed={endorsed}
                      />
                    ) : (
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {skill.endorsements.length} endorsements
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Education, Projects, Certifications */}
        {(profile.educations.length > 0 ||
          profile.projects.length > 0 ||
          profile.certifications.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.educations.length > 0 && (
              <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <GraduationCap className="h-4 w-4 text-emerald-500" />
                  <span>Education</span>
                </div>
                {profile.educations.map((edu) => (
                  <div key={edu.id} className="text-xs space-y-0.5">
                    <p className="font-semibold">{edu.institution}</p>
                    <p className="text-[var(--muted-foreground)]">
                      {edu.degree} {edu.field ? `in ${edu.field}` : ""}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {profile.certifications.length > 0 && (
              <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Award className="h-4 w-4 text-emerald-500" />
                  <span>Licenses &amp; Certifications</span>
                </div>
                {profile.certifications.map((cert) => (
                  <div key={cert.id} className="text-xs space-y-0.5">
                    <p className="font-semibold">{cert.name}</p>
                    <p className="text-[var(--muted-foreground)]">{cert.issuer}</p>
                  </div>
                ))}
              </section>
            )}

            {profile.projects.length > 0 && (
              <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3 md:col-span-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <FolderGit2 className="h-4 w-4 text-emerald-500" />
                  <span>Projects</span>
                </div>
                {profile.projects.map((proj) => (
                  <div key={proj.id} className="text-xs space-y-1">
                    <p className="font-semibold">{proj.title}</p>
                    {proj.description && (
                      <p className="text-[var(--muted-foreground)]">{proj.description}</p>
                    )}
                  </div>
                ))}
              </section>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
