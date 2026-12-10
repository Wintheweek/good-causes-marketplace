import { useEffect, useMemo, useState } from "react";
import { NonprofitCard } from "@/components/NonprofitCard";
import { getCity, getRecentSearches, setCity } from "@/lib/local-prefs";
import { suggestNonprofits, type Suggestable } from "@/lib/suggestions";

type Item = Suggestable & {
  image_url: string | null; goal_cents: number; donor_count: number;
};

/** "Suggested for you": based on a city the person saves and what they've searched for on this device. */
export function SuggestedSection({ list, upvotes }: { list: Item[]; upvotes: Record<string, number> }) {
  const [city, setCityState] = useState("");
  const [draft, setDraft] = useState("");
  const [searches, setSearches] = useState<string[]>([]);

  useEffect(() => {
    const saved = getCity();
    setCityState(saved);
    setDraft(saved);
    setSearches(getRecentSearches());
  }, []);

  const { items, personalized } = useMemo(
    () => suggestNonprofits(list, { city, searches, upvotes, limit: 3 }),
    [list, city, searches, upvotes],
  );

  if (list.length === 0) return null;

  return (
    <section aria-labelledby="suggested" className="mx-auto max-w-6xl px-6 pt-14 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id="suggested" className="text-2xl md:text-3xl">{personalized ? "Suggested for you" : "Popular right now"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {personalized
              ? "Based on your city and what you've searched for. This stays on your device."
              : "Add your city to see nonprofits near you, or search for a cause."}
          </p>
        </div>
        <form
          className="flex w-full gap-2 sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            setCity(draft);
            setCityState(draft.trim());
          }}
        >
          <label htmlFor="city" className="sr-only">Your city</label>
          <input
            id="city"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Your city"
            autoComplete="address-level2"
            className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-4 text-base sm:w-48"
          />
          <button type="submit" className="h-11 shrink-0 rounded-xl border border-input bg-card px-4 text-sm font-semibold hover:border-primary">
            Save city
          </button>
        </form>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((o, i) => <NonprofitCard key={o.id} index={i} upvotes={upvotes[o.id] ?? 0} {...o} />)}
      </div>
    </section>
  );
}
