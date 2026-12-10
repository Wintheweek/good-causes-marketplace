import { describe, expect, it } from "vitest";
import { dollarsToCents, progressPercent } from "@/lib/donation-rules";

describe("donation rules", () => {
  it("rejects donations under $1", () => { expect(dollarsToCents("0.5")).toBeNull(); });
  it("converts dollars to cents", () => { expect(dollarsToCents("25.50")).toBe(2550); });
  it("caps progress at 100%", () => { expect(progressPercent(5000, 1000)).toBe(100); });
});
