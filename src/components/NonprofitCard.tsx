import { Link } from "@tanstack/react-router";
import { ArrowBigUp } from "lucide-react";
import type { CSSProperties } from "react";
import { formatUsd, progressPercent } from "@/lib/donation-rules";

type Props = {
  id: string; name: string; tagline: string; category: string; location: string;
  image_url: string | null; goal_cents: number; raised_cents: number; donor_count: number;
  /** Position in the grid, used to stagger the one-time fill animation. */
  index?: number;
  /** How many people have upvoted this nonprofit. */
  upvotes?: number;
};

const CATEGORY_COLOR: Record<string, string> = {
  Community: "oklch(0.47 0.24 270)",
  Education: "oklch(0.62 0.16 235)",
  Environment: "oklch(0.58 0.16 150)",
  Health: "oklch(0.62 0.21 20)",
  Hunger: "oklch(0.68 0.17 55)",
  Animals: "oklch(0.55 0.2 305)",
  Arts: "oklch(0.64 0.21 350)",
  Housing: "oklch(0.58 0.11 195)",
};

export function categoryColor(category: string): string {
  return CATEGORY_COLOR[category] ?? "oklch(0.47 0.24 270)";
}

export function CategoryChip({ category, className = "" }: { category: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-sm font-medium text-foreground ${className}`}>
      <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: categoryColor(category) }} />
      {category}
    </span>
  );
}

export function NonprofitCard({ index = 0, upvotes = 0, ...o }: Props) {
  const pct = progressPercent(o.raised_cents, o.goal_cents);
  const fillStyle = { "--fill": pct, "--fill-delay": `${Math.min(index, 8) * 70}ms` } as CSSProperties;

  return (
    <Link
      to="/nonprofits/$id"
      params={{ id: o.id }}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card transition-colors hover:border-primary"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
        {o.image_url ? (
          <img src={o.image_url} alt={o.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-7xl font-extrabold text-primary/30">{o.name.charAt(0)}</div>
        )}
        <CategoryChip category={o.category} className="absolute left-4 top-4 shadow-sm" />
        {upvotes > 0 && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-sm font-semibold shadow-sm">
            <ArrowBigUp aria-hidden className="size-4 fill-current text-primary" />
            <span className="sr-only">Upvotes: </span>{upvotes}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6 pb-5">
        <div>
          <h3 className="font-display text-2xl leading-tight">{o.name}</h3>
          {o.location && <p className="mt-1 text-sm text-muted-foreground">{o.location}</p>}
        </div>
        <p className="line-clamp-2 text-[0.95rem] leading-relaxed text-foreground/80">{o.tagline}</p>
      </div>

      <div className="relative mt-auto bg-sun-soft px-6 pb-6 pt-5" style={fillStyle}>
        <div aria-hidden className="absolute inset-x-0 top-0 h-2 bg-sun/30">
          <div className="fill-bar h-full bg-sun" />
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-3xl font-extrabold tracking-tight">{formatUsd(o.raised_cents)}</p>
            <p className="mt-0.5 text-sm text-foreground/75">
              {pct}% of {formatUsd(o.goal_cents)} goal, {o.donor_count} {o.donor_count === 1 ? "donor" : "donors"}
            </p>
          </div>
          <span className="shrink-0 rounded-xl bg-sun px-4 py-2 text-sm font-semibold text-sun-foreground group-hover:brightness-95">Donate</span>
        </div>
      </div>
    </Link>
  );
}
