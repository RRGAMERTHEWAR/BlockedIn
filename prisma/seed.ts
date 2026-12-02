import { PrismaClient, JobType, SystemRole, CompanyRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CraftedIn DemocracyCraft demo data...");

  const mayor = await prisma.user.upsert({
    where: { discordId: "100000000000000001" },
    update: {},
    create: {
      discordId: "100000000000000001",
      username: "mayor_alex",
      globalName: "Alex Mercer",
      email: "alex@democracycraft.net",
      systemRole: SystemRole.ADMIN,
      onboarded: true,
      profile: {
        create: {
          slug: "alex-mercer",
          displayName: "Alex Mercer",
          minecraftIgn: "AlexMercerDC",
          minecraftVerified: true,
          headline: "Mayor of Oakridge | Urban Planner & Real Estate Developer",
          bio: "Serving the citizens of Oakridge since 2024. Passionate about sustainable town zoning, public transit, and thriving local businesses.",
          location: "Oakridge, Redmont",
          pronouns: "he/him",
          isHiring: true,
          showEconomyWidget: true,
          reportedNetWorth: 245000,
          languages: ["English", "Redmontian"],
          achievements: ["Mayor of the Year 2025", "Oakridge Rail Expansion Lead"],
          skills: {
            create: [
              { name: "Urban Planning" },
              { name: "Public Administration" },
              { name: "Real Estate" },
            ],
          },
        },
      },
      discordRoleBadges: {
        create: [
          { roleId: "dc-citizen", roleName: "Citizen", color: "#4ade80" },
          { roleId: "dc-mayor", roleName: "Mayor", color: "#fbbf24" },
        ],
      },
    },
  });

  const banker = await prisma.user.upsert({
    where: { discordId: "100000000000000002" },
    update: {},
    create: {
      discordId: "100000000000000002",
      username: "elena_vance",
      globalName: "Elena Vance",
      email: "elena@democracycraft.net",
      onboarded: true,
      profile: {
        create: {
          slug: "elena-vance",
          displayName: "Elena Vance",
          minecraftIgn: "ElenaVance",
          minecraftVerified: true,
          headline: "Managing Director at Redmont Reserve Bank | Licensed Financial Advisor",
          bio: "Helping DemocracyCraft entrepreneurs secure business loans, manage corporate treasuries, and scale across Redmont.",
          location: "Reveille, Redmont",
          pronouns: "she/her",
          isHiring: true,
          showEconomyWidget: true,
          reportedNetWorth: 890000,
          skills: {
            create: [
              { name: "Corporate Finance" },
              { name: "Investment Banking" },
              { name: "Risk Management" },
            ],
          },
        },
      },
      discordRoleBadges: {
        create: [
          { roleId: "dc-citizen", roleName: "Citizen", color: "#4ade80" },
          { roleId: "dc-banker", roleName: "Licensed Banker", color: "#38bdf8" },
        ],
      },
    },
  });

  const bank = await prisma.company.upsert({
    where: { slug: "redmont-reserve-bank" },
    update: {},
    create: {
      slug: "redmont-reserve-bank",
      name: "Redmont Reserve Bank",
      tagline: "Powering DemocracyCraft's economy since 2023.",
      about: "Premier commercial and investment bank serving citizens, towns, and corporations across DemocracyCraft.",
      industry: "Banking & Finance",
      size: "11-50 employees",
      foundedYear: 2023,
      isVerified: true,
      valuation: 2500000,
      members: {
        create: [{ userId: banker.id, role: CompanyRole.OWNER }],
      },
      jobs: {
        create: [
          {
            title: "Junior Loan Officer",
            description: "Review small-business loan applications from new DemocracyCraft entrepreneurs and manage client accounts.",
            type: JobType.FULL_TIME,
            location: "Reveille, Redmont",
            isRemote: false,
            experienceLevel: "Entry",
            salaryMin: 1500,
            salaryMax: 3000,
          },
        ],
      },
    },
  });

  await prisma.post.create({
    data: {
      authorId: mayor.id,
      content: "Excited to announce the new Oakridge Commercial District zoning! Looking for builders, shopkeepers, and a town clerk. #Oakridge #DemocracyCraft #Hiring",
      hashtags: ["Oakridge", "DemocracyCraft", "Hiring"],
      impressions: 142,
    },
  });

  await prisma.post.create({
    data: {
      authorId: banker.id,
      companyId: bank.id,
      content: "Redmont Reserve Bank just crossed DC$2.5M in total assets under management! We are hiring a Junior Loan Officer in Reveille. #Finance #Redmont",
      hashtags: ["Finance", "Redmont"],
      impressions: 98,
    },
  });

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
