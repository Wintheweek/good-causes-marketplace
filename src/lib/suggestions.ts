export type Suggestable = {
  id: string;
  name: string;
  tagline: string;
  category: string;
  location: string;
  raised_cents: number;
};

type Options = {
  city?: string;
  searches?: string[];
  upvotes?: Record<string, number>;
  limit?: number;
};

const text = (o: Suggestable) => `${o.name} ${o.tagline} ${o.category} ${o.location}`.toLowerCase();

/** True when every word of the query appears somewhere in the nonprofit's text. */
export function matchesQuery(o: Suggestable, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = text(o);
  return words.every((w) => hay.includes(w));
}

/**
 * Picks nonprofits to suggest. Relevance comes from the person's city (matches the listing's
 * location) and recent searches; upvotes and money raised only break ties. With no city and no
 * searches, falls back to the most popular listings.
 */
export function suggestNonprofits<T extends Suggestable>(list: T[], opts: Options): { items: T[]; personalized: boolean } {
  const limit = opts.limit ?? 3;
  const city = opts.city?.trim().toLowerCase() ?? "";
  const searches = (opts.searches ?? []).map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 2);

  const scored = list.map((o) => {
    const hay = text(o);
    let relevance = 0;
    if (city && o.location.toLowerCase().includes(city)) relevance += 3;
    for (const s of searches) if (s.split(/\s+/).every((w) => hay.includes(w))) relevance += 2;
    const popularity = (opts.upvotes?.[o.id] ?? 0) * 0.5 + Math.log1p(o.raised_cents / 100) * 0.1;
    return { o, relevance, total: relevance + popularity };
  });

  const relevant = scored.filter((s) => s.relevance > 0);
  if (relevant.length > 0) {
    return { items: relevant.sort((a, b) => b.total - a.total).slice(0, limit).map((s) => s.o), personalized: true };
  }
  return { items: scored.sort((a, b) => b.total - a.total).slice(0, limit).map((s) => s.o), personalized: false };
}
