import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { NonprofitCard } from "@/components/NonprofitCard";
import { Button } from "@/components/ui/button";
import { CATEGORIES, nonprofitsQuery } from "@/lib/nonprofits";
import { formatUsd } from "@/lib/donation-rules";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ category: z.string().optional() }),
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
  errorComponent: () => <p className="p-10 text-center">Couldn't load nonprofits. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Not found.</p>,
});

function Home() {
  const { data } = useSuspenseQuery(nonprofitsQuery());
  const { category } = Route.useSearch();
  const list = category ? data.filter((o) => o.category === category) : data;
  const total = data.reduce((s, o) => s + o.raised_cents, 0);

  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[1.4fr_1fr] md:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-accent">A giving marketplace</p>
          <h1 className="text-5xl font-bold leading-[1.05] text-primary md:text-7xl">Give where it grows.</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Nonprofits share their story. You choose who to back. Every donation goes straight toward a goal you can watch fill up.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="#browse">Find a cause</a></Button>
            <Button asChild size="lg" variant="outline"><Link to="/auth">List your nonprofit</Link></Button>
          </div>
        </div>
        <div className="flex flex-col justify-end gap-4 rounded-3xl bg-primary p-8 text-primary-foreground">
          <div>
            <div className="font-serif text-5xl font-bold">{formatUsd(total)}</div>
            <div className="text-primary-foreground/70">raised on GiveCommons</div>
          </div>
          <div>
            <div className="font-serif text-5xl font-bold">{data.length}</div>
            <div className="text-primary-foreground/70">nonprofits listed</div>
          </div>
        </div>
      </section>

      <section id="browse" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-bold">Browse nonprofits</h2>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={!category ? "default" : "outline"} asChild><Link to="/" search={{}}>All</Link></Button>
            {CATEGORIES.map((c) => (
              <Button key={c} size="sm" variant={category === c ? "default" : "outline"} asChild>
                <Link to="/" search={{ category: c }}>{c}</Link>
              </Button>
            ))}
          </div>
        </div>
        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-lg">No nonprofits here yet.</p>
            <p className="mt-1 text-muted-foreground">Run a nonprofit? Be the first to share your story.</p>
            <Button asChild className="mt-6"><Link to="/auth">List your nonprofit</Link></Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((o) => <NonprofitCard key={o.id} {...o} />)}
          </div>
        )}
      </section>
    </main>
  );
}
