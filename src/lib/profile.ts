export interface CompletenessInput {
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  minecraftIgn?: string | null;
  experienceCount: number;
  educationCount: number;
  skillCount: number;
}

export function calculateProfileCompleteness(input: CompletenessInput): number {
  let score = 0;
  if (input.headline) score += 15;
  if (input.bio) score += 15;
  if (input.location) score += 10;
  if (input.minecraftIgn) score += 15;
  if (input.experienceCount > 0) score += 20;
  if (input.educationCount > 0) score += 10;
  if (input.skillCount >= 3) score += 15;
  else if (input.skillCount > 0) score += 5;
  return Math.min(100, score);
}
