# BlockedIn

**BlockedIn** is a **De Ruyter** product — a production-grade professional networking platform built for the **DemocracyCraft** Minecraft server. Players can showcase their in-game careers, businesses, government roles, and skills, find jobs, hire staff, and network across Redmont.

## Tech Stack
- **Framework**: Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: Auth.js (NextAuth v5) with **Discord OAuth2 only** + optional Guild Gate & Role Sync
- **Validation & State**: Zod, React Hook Form, TanStack Query
- **Testing**: Vitest

## Local Development

1. **Start PostgreSQL**:
   ```bash
   docker compose up -d postgres
   ```
2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Fill in `AUTH_SECRET`, `AUTH_DISCORD_ID`, and `AUTH_DISCORD_SECRET` (and optionally `DISCORD_GUILD_ID` to restrict login to DemocracyCraft Discord members).
3. **Install & push schema**:
   ```bash
   pnpm install
   pnpm exec prisma generate
   pnpm exec prisma db push
   pnpm exec tsx prisma/seed.ts
   ```
4. **Run dev server**:
   ```bash
   pnpm dev
   ```

## Scripts
- `pnpm dev` — Start development server
- `pnpm build` — Production build
- `pnpm lint` — ESLint
- `pnpm exec tsc --noEmit` — TypeScript check
- `pnpm exec vitest run` — Unit tests

## Deployment
Deploy to **Vercel** (Next.js) with **Neon / Supabase / RDS** (PostgreSQL) and **Cloudflare R2** (S3-compatible media). Set all variables from `.env.example` in your hosting provider's environment settings and configure your Discord OAuth2 redirect URI to `https://<your-domain>/api/auth/callback/discord`.
