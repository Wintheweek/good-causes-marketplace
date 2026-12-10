import { describe, expect, it } from "vitest";
import { matchesQuery, suggestNonprofits } from "@/lib/suggestions";

const mk = (id: string, name: string, category: string, location: string, raised = 0) => ({
  id, name, tagline: "", category, location, raised_cents: raised,
});
const list = [
  mk("a", "Eastside Pantry", "Hunger", "Atlanta, GA", 500000),
  mk("b", "Riverbend Reading", "Education", "Decatur, GA", 100000),
  mk("c", "Paws Rescue", "Animals", "Austin, TX", 900000),
];

describe("matchesQuery", () => {
  it("needs every word to match", () => {
    expect(matchesQuery(list[0]!, "pantry atlanta")).toBe(true);
    expect(matchesQuery(list[0]!, "pantry austin")).toBe(false);
  });
  it("matches everything for an empty query", () => { expect(matchesQuery(list[1]!, "  ")).toBe(true); });
});

describe("suggestNonprofits", () => {
  it("ranks the saved city first", () => {
    const r = suggestNonprofits(list, { city: "atlanta" });
    expect(r.personalized).toBe(true);
    expect(r.items.map((o) => o.id)).toEqual(["a"]);
  });
  it("uses recent searches", () => {
    const r = suggestNonprofits(list, { searches: ["reading"] });
    expect(r.items[0]?.id).toBe("b");
  });
  it("falls back to popular listings with no signals", () => {
    const r = suggestNonprofits(list, { upvotes: { b: 10 } });
    expect(r.personalized).toBe(false);
    expect(r.items[0]?.id).toBe("b");
  });
});
