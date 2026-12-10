import { Link } from "@tanstack/react-router";
import { Progress } from "@/components/ui/progress";
import { formatUsd, progressPercent } from "@/lib/donation-rules";

type Props = {
  id: string; name: string; tagline: string; category: string; location: string;
  image_url: string | null; goal_cents: number; raised_cents: number; donor_count: number;
};

export function NonprofitCard(o: Props) {
  return (
    <Link to="/nonprofits/$id" params={{ id: o.id }} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg">
      <div className="aspect-[16/10] overflow-hidden bg-secondary">
        {o.image_url ? (
          <img src={o.image_url} alt={o.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-5xl text-primary/40">{o.name.charAt(0)}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-accent">
          <span>{o.category}</span>{o.location && <span className="text-muted-foreground">· {o.location}</span>}
        </div>
        <h3 className="text-xl font-semibold leading-tight">{o.name}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{o.tagline}</p>
        <div className="mt-auto space-y-2 pt-2">
          <Progress value={progressPercent(o.raised_cents, o.goal_cents)} />
          <div className="flex justify-between text-sm">
            <span className="font-semibold">{formatUsd(o.raised_cents)} <span className="font-normal text-muted-foreground">of {formatUsd(o.goal_cents)}</span></span>
            <span className="text-muted-foreground">{o.donor_count} donors</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
