import { describe, it, expect } from "vitest";
import { formatCurrency, slugify } from "./utils";

describe("utils", () => {
  it("formats DemocracyCraft currency", () => {
    expect(formatCurrency(2500)).toBe("DC$2,500");
  });

  it("slugifies profile and company names", () => {
    expect(slugify("Redmont Reserve Bank!")).toBe("redmont-reserve-bank");
    expect(slugify("  Alex_Mercer  ")).toBe("alex-mercer");
  });
});
