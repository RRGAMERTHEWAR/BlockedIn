import { describe, it, expect } from "vitest";
import { calculateProfileCompleteness } from "./profile";

describe("calculateProfileCompleteness", () => {
  it("returns 0 for empty profile", () => {
    expect(
      calculateProfileCompleteness({
        experienceCount: 0,
        educationCount: 0,
        skillCount: 0,
      })
    ).toBe(0);
  });

  it("returns 100 for complete profile", () => {
    expect(
      calculateProfileCompleteness({
        headline: "Mayor",
        bio: "Serving Oakridge",
        location: "Oakridge",
        minecraftIgn: "AlexMercerDC",
        experienceCount: 1,
        educationCount: 1,
        skillCount: 3,
      })
    ).toBe(100);
  });
});
