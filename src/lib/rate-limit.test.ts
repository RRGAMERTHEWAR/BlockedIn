import { describe, it, expect } from "vitest";
import { rateLimit } from "./rate-limit";

describe("rateLimit", () => {
  it("allows requests within limit and blocks when exceeded", () => {
    const key = `test-${Date.now()}`;
    expect(rateLimit(key, 2, 60_000)).toEqual({ allowed: true, remaining: 1 });
    expect(rateLimit(key, 2, 60_000)).toEqual({ allowed: true, remaining: 0 });
    expect(rateLimit(key, 2, 60_000)).toEqual({ allowed: false, remaining: 0 });
  });
});
