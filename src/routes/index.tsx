import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import { z } from "zod";
import { NonprofitCard, categoryColor } from "@/components/NonprofitCard";
import { ConnectionError } from "@/components/ConnectionError";
import { SearchBar } from "@/components/SearchBar";
import { SuggestedSection } from "@/components/SuggestedSection";
import { Button } from "@/components/ui/button";
import { CATEGORIES, nonprofitsQuery } from "@/lib/nonprofits";
import { formatUsd, progressPercent } from "@/lib/donation-rules";
import { matchesQuery } from "@/lib/suggestions";
import { upvoteCountsQuery } from "@/lib/upvotes";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ category: z.string().optional(), q: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(nonprofitsQuery()),
  head: () => ({
    meta: [
      { title: "GiveCommons — fund the nonprofits you believe in" },
      { name: "description", content: "Discover nonprofits, read their stories and donate directly on GiveCommons." },
      { property: "og:title", content: "GiveCommons — fund the nonprofits you believe in" },
      { property: "og:description", content: "Discover nonprofits, read their stories and donate directly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
  errorComponent: () => <ConnectionError>Couldn't load nonprofits. Refresh the page to try again.</ConnectionError>,
  notFoundComponent: () => <p className="p-10 text-center">Page not found.</p>,
});

/** Platform-wide gauge: how much of every listed goal has been raised. */
function Gauge({ raised, goal }: { raised: number; goal: number }) {
  const pct = progressPercent(raised, goal);
  return (
    <div
      role="img"
      aria-label={`${pct}% of all fundraising goals reached`}
      className="relative isolate aspect-[4/5] overflow-hidden rounded-[2rem] bg-foreground"
      style={{ "--fill": pct } as CSSProperties}
    >
      <div className="fill-layer border-t-4 border-sun-soft bg-sun" />
      {[25, 50, 75].map((tick) => (
        <div key={tick} aria-hidden className="absolute inset-x-0 border-t border-white/25" style={{ bottom: `${tick}%` }}>
          <span className="absolute left-4 -translate-y-full pb-1 text-xs font-medium text-white/80">{tick}%</span>
        </div>
      ))}
    </div>
  );
}

function Home() {
  const { data } = useSuspenseQuery(nonprofitsQuery());
  const { category, q } = Route.useSearch();
  const upvotes = useQuery(upvoteCountsQuery()).data ?? {};
  const query = q ?? "";
  const list = data.filter((o) => (!category || o.category === category) && matchesQuery(o, query));
  const raised = data.reduce((s, o) => s + o.raised_cents, 0);
  const goal = data.reduce((s, o) => s + o.goal_cents, 0);

  return (
    <main>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-end gap-12 px-6 pb-16 pt-14 md:grid-cols-[1.35fr_1fr] md:pb-24 md:pt-20">
          <div>
            {/* Two layers: white headline in front, the same words offset in ink behind it. */}
            <h1 className="font-hero text-4xl leading-[1.08] tracking-[-0.035em] text-white [text-shadow:0.055em_0.055em_0_oklch(0.2_0.07_275)] sm:text-5xl md:text-6xl">
              Back the people doing the work.
            </h1>
            <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-white/85">
              Nonprofits tell you what they need and how much. You pick who to fund and give directly. Every tile fills up as donations arrive.
            </p>
            <div className="mt-8">
              <SearchBar query={query} category={category} tone="hero" id="hero-search" />
            </div>
            <div className="mt-4">
              <Button asChild size="lg" variant="outline" className="border-white/60 bg-transparent text-white hover:border-white hover:bg-white/10 hover:text-white focus-visible:ring-white focus-visible:ring-offset-primary"><Link to="/auth">List your nonprofit</Link></Button>
            </div>
          </div>

          <figure className="max-w-sm md:max-w-none">
            <Gauge raised={raised} goal={goal} />
            <figcaption className="mt-4 text-[0.95rem] leading-relaxed text-white/85">
              {data.length === 0 ? (
                "No nonprofits are listed yet."
              ) : (
                <>
                  <strong className="font-display text-2xl font-extrabold text-white">{formatUsd(raised)}</strong>{" "}
                  raised toward {formatUsd(goal)} in goals, across {data.length} {data.length === 1 ? "nonprofit" : "nonprofits"}.
                </>
              )}
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="how-giving-works" className="mx-auto max-w-6xl px-6 pt-14 md:pt-16">
        <h2 id="how-giving-works" className="text-2xl md:text-3xl">Giving takes three steps</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Pick a cause", "Browse below and open a nonprofit that speaks to you."],
            ["Choose an amount", "Tap $10, $25, $50 or $100, or type your own."],
            ["Pay by card", "Check out securely and get a receipt by email."],
          ].map(([title, text], i) => (
            <li key={title} className="flex gap-4 rounded-[1.25rem] border border-border bg-card p-5">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-sun font-display text-lg font-extrabold text-sun-foreground">{i + 1}</span>
              <div>
                <p className="font-display text-lg font-extrabold leading-tight">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/75">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <SuggestedSection list={data} upvotes={upvotes} />

      <section id="browse" className="mx-auto max-w-6xl scroll-mt-6 px-6 pt-14 md:pt-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h2 className="text-3xl md:text-4xl">{query ? `Results for "${query}"` : "Browse nonprofits"}</h2>
          <nav aria-label="Filter by cause" className="flex flex-wrap gap-2">
            <Link
              to="/"
              search={{ ...(query && { q: query }) }}
              aria-current={!category ? "true" : undefined}
              className="rounded-full border border-input bg-card px-4 py-1.5 text-sm font-medium hover:border-primary aria-[current=true]:border-foreground aria-[current=true]:bg-foreground aria-[current=true]:text-background"
            >
              All
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                to="/"
                search={{ category: c, ...(query && { q: query }) }}
                aria-current={category === c ? "true" : undefined}
                className="inline-flex items-center gap-2 rounded-full border border-input bg-card px-4 py-1.5 text-sm font-medium hover:border-primary aria-[current=true]:border-foreground aria-[current=true]:bg-foreground aria-[current=true]:text-background"
              >
                <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: categoryColor(c) }} />
                {c}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mb-6"><SearchBar query={query} category={category} id="browse-search" /></div>

        {list.length === 0 ? (
          <div className="rounded-[1.75rem] border-2 border-dashed border-input p-12">
            <p className="font-display text-2xl font-extrabold">{query ? `Nothing matches "${query}".` : category ? `No ${category.toLowerCase()} nonprofits yet.` : "No nonprofits yet."}</p>
            <p className="mt-2 max-w-md text-muted-foreground">{query ? "Try a shorter search, a cause like Hunger, or a nearby city." : "Run a nonprofit? Publish your profile and set a goal. It takes a few minutes."}</p>
            <Button asChild className="mt-6"><Link to="/auth">List your nonprofit</Link></Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((o, i) => <NonprofitCard key={o.id} index={i} upvotes={upvotes[o.id] ?? 0} {...o} />)}
          </div>
        )}
      </section>
    </main>
  );
}
