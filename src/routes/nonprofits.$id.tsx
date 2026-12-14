import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { UpvoteButton } from "@/components/UpvoteButton";
import { ConnectionError } from "@/components/ConnectionError";
import { CategoryChip } from "@/components/NonprofitCard";
import { nonprofitQuery } from "@/lib/nonprofits";
import { dollarsToCents, formatUsd, progressPercent } from "@/lib/donation-rules";
import { createDonationCheckout } from "@/lib/donations.functions";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { requireOnline } from "@/lib/connectivity";

export const Route = createFileRoute("/nonprofits/$id")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(nonprofitQuery(params.id));
    if (!d.org) throw notFound();
    return { name: d.org.name, tagline: d.org.tagline, image: d.org.image_url };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — GiveCommons` },
          { name: "description", content: loaderData.tagline },
          { property: "og:title", content: `${loaderData.name} — GiveCommons` },
          { property: "og:description", content: loaderData.tagline },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(loaderData.image?.startsWith("https://") ? [{ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image }] : []),
        ]
      : [{ title: "Nonprofit — GiveCommons" }, { name: "robots", content: "noindex" }],
  }),
  component: NonprofitPage,
  notFoundComponent: () => <p className="p-16 text-center text-lg">This nonprofit isn't listed.</p>,
  errorComponent: () => <ConnectionError>Couldn't load this nonprofit. Refresh the page to try again.</ConnectionError>,
});

const PRESETS = [10, 25, 50, 100];

function NonprofitPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(nonprofitQuery(id));
  const org = data.org!;
  const [amount, setAmount] = useState("25");
  const [donorName, setDonorName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [checkoutKey, setCheckoutKey] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const startCheckout = useServerFn(createDonationCheckout);
  const cents = dollarsToCents(amount);

  const fetchClientSecret = useCallback(async () => {
    const r = await startCheckout({
      data: {
        nonprofitId: org.id,
        amountInCents: cents ?? 0,
        ...(!anonymous && donorName.trim() && { donorName: donorName.trim() }),
        ...(message.trim() && { message: message.trim() }),
        returnUrl: `${window.location.origin}/donate/thanks?org=${org.id}&session_id={CHECKOUT_SESSION_ID}`,
        environment: getStripeEnvironment(),
      },
    });
    if ("error" in r) throw new Error(r.error);
    return r.clientSecret;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutKey]);
  const options = useMemo(() => ({ fetchClientSecret }), [fetchClientSecret]);

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-6 pb-28 pt-10 lg:grid-cols-[1.5fr_1fr] lg:py-14">
      <article>
        {org.image_url && <img src={org.image_url} alt={org.name} className="mb-8 aspect-[16/9] w-full rounded-[2rem] object-cover" />}
        <CategoryChip category={org.category} className="border border-border" />
        <h1 className="mt-4 text-4xl md:text-6xl">{org.name}</h1>
        {org.location && <p className="mt-3 text-muted-foreground">{org.location}</p>}
        <p className="mt-5 max-w-[40rem] text-xl leading-relaxed text-foreground/85">{org.tagline}</p>
        <div className="mt-6"><UpvoteButton nonprofitId={org.id} /></div>
        <div className="mt-8 max-w-[65ch] whitespace-pre-line text-[1.05rem] leading-[1.75]">{org.description}</div>
        {org.website && (
          <Button asChild variant="outline" className="mt-8">
            <a href={org.website} target="_blank" rel="noopener noreferrer">Visit website</a>
          </Button>
        )}

        <h2 className="mt-16 text-2xl md:text-3xl">Recent supporters</h2>
        {data.donations.length === 0 ? (
          <p className="mt-3 text-muted-foreground">No donations yet. Yours could be the first.</p>
        ) : (
          <ul className="mt-4 max-w-[40rem] divide-y divide-border border-y border-border">
            {data.donations.map((d) => (
              <li key={d.id} className="py-4">
                <div className="flex items-baseline justify-between gap-4"><span className="font-semibold">{d.donor_name}</span><span className="font-display text-lg font-extrabold">{formatUsd(d.amount_cents)}</span></div>
                {d.message && <p className="mt-1 text-[0.95rem] text-muted-foreground">“{d.message}”</p>}
              </li>
            ))}
          </ul>
        )}
      </article>

      <aside id="give" className="order-first h-fit scroll-mt-4 overflow-hidden rounded-[2rem] border border-border bg-card lg:order-none lg:sticky lg:top-6">
        <div className="relative isolate bg-primary p-6 text-primary-foreground" style={{ "--fill": progressPercent(org.raised_cents, org.goal_cents) } as CSSProperties}>
          <div aria-hidden className="fill-layer -z-10 border-t-4 border-sun-soft bg-sun" />
          <div className="rounded-xl bg-card p-4 text-card-foreground">
            <div className="font-display text-4xl font-extrabold tracking-tight">{formatUsd(org.raised_cents)}</div>
            <div className="mt-1 text-sm text-muted-foreground">raised of {formatUsd(org.goal_cents)} goal, from {org.donor_count} {org.donor_count === 1 ? "donor" : "donors"}</div>
          </div>
          <p className="mt-3">
            <span className="inline-block rounded-md bg-sun px-2 py-0.5 text-sm font-semibold text-sun-foreground">{progressPercent(org.raised_cents, org.goal_cents)}% funded</span>
          </p>
        </div>
        <div className="p-6">
        <h2 className="text-2xl">Give to {org.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pick an amount, then pay by card. That's all it takes.</p>

        {checkoutKey === null ? (
          <form data-online-action="donate" className="mt-5 space-y-5" onSubmit={(e) => {
            e.preventDefault();
            setErr(null);
            if (!requireOnline("donate")) return;
            if (!cents) { setErr("Enter an amount between $1 and $100,000."); return; }
            try { getStripeEnvironment(); setCheckoutKey(Date.now()); } catch (x) { setErr((x as Error).message); }
          }}>
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((p) => (
                <Button key={p} type="button" size="lg" variant={amount === String(p) ? "default" : "outline"} aria-pressed={amount === String(p)} onClick={() => setAmount(String(p))}>${p}</Button>
              ))}
            </div>
            <div>
              <Label htmlFor="amt">Or enter another amount</Label>
              <div className="relative mt-1.5">
                <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input id="amt" inputMode="decimal" className="h-11 pl-7 text-base" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="dn">Your name</Label>
                <Input
                  id="dn"
                  maxLength={80}
                  autoComplete="name"
                  disabled={anonymous}
                  className="mt-1.5 h-11 text-base"
                  value={anonymous ? "" : donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder={anonymous ? "Your name will show as Anonymous" : "How should we credit you?"}
                />
                <div className="mt-3 flex items-center gap-3">
                  <Checkbox id="anon" className="size-6 rounded-md" checked={anonymous} onCheckedChange={(v) => setAnonymous(v === true)} />
                  <Label htmlFor="anon" className="cursor-pointer text-base font-normal">Give anonymously</Label>
                </div>
              </div>
              <div>
                <Label htmlFor="msg">Add a note</Label>
                <Textarea id="msg" maxLength={280} rows={3} className="mt-1.5 text-base" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Words of support for the team (optional)" />
              </div>
            </div>
            {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
            <Button type="submit" size="lg" variant="sun" className="h-14 w-full text-lg">Donate {cents ? formatUsd(cents) : ""}</Button>
            <p className="text-center text-xs text-muted-foreground">Secure checkout by Stripe. You'll get a receipt by email.</p>
          </form>
        ) : (
          <div>
            <EmbeddedCheckoutProvider key={checkoutKey} stripe={getStripe()} options={options}>
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
            <Button variant="ghost" className="mt-3 w-full" onClick={() => setCheckoutKey(null)}>Change amount</Button>
          </div>
        )}
        </div>
      </aside>

      {/* Phone only: a Donate button that stays on screen while reading the story. */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <Button asChild size="lg" variant="sun" className="h-12 w-full text-base"><a href="#give">Donate to {org.name}</a></Button>
      </div>
    </main>
  );
}
