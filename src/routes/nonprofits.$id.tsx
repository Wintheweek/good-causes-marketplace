import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { nonprofitQuery } from "@/lib/nonprofits";
import { dollarsToCents, formatUsd, progressPercent } from "@/lib/donation-rules";
import { createDonationCheckout } from "@/lib/donations.functions";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";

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
  errorComponent: ({ error }: ErrorComponentProps) => <p className="p-16 text-center">{error instanceof Error ? error.message : "Something went wrong."}</p>,
});

const PRESETS = [10, 25, 50, 100];

function NonprofitPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(nonprofitQuery(id));
  const org = data.org!;
  const [amount, setAmount] = useState("25");
  const [donorName, setDonorName] = useState("");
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
        ...(donorName.trim() && { donorName: donorName.trim() }),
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
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[1.5fr_1fr]">
      <article>
        {org.image_url && <img src={org.image_url} alt={org.name} className="mb-8 aspect-[16/9] w-full rounded-3xl object-cover" />}
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">{org.category}{org.location && ` · ${org.location}`}</p>
        <h1 className="mt-2 text-4xl font-bold text-primary md:text-5xl">{org.name}</h1>
        <p className="mt-4 text-xl text-muted-foreground">{org.tagline}</p>
        <div className="mt-8 whitespace-pre-line leading-relaxed">{org.description}</div>
        {org.website && <a href={org.website} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block font-medium text-primary underline">Visit website</a>}

        <h2 className="mt-12 text-2xl font-bold">Recent supporters</h2>
        {data.donations.length === 0 ? (
          <p className="mt-3 text-muted-foreground">No donations yet — be the first.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {data.donations.map((d) => (
              <li key={d.id} className="py-3">
                <div className="flex justify-between"><span className="font-medium">{d.donor_name}</span><span className="font-semibold">{formatUsd(d.amount_cents)}</span></div>
                {d.message && <p className="text-sm text-muted-foreground">“{d.message}”</p>}
              </li>
            ))}
          </ul>
        )}
      </article>

      <aside className="h-fit rounded-3xl border border-border bg-card p-6 lg:sticky lg:top-6">
        <div className="font-serif text-4xl font-bold">{formatUsd(org.raised_cents)}</div>
        <div className="text-muted-foreground">raised of {formatUsd(org.goal_cents)} goal · {org.donor_count} donors</div>
        <Progress className="mt-4" value={progressPercent(org.raised_cents, org.goal_cents)} />

        {checkoutKey === null ? (
          <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); setErr(null); if (!cents) { setErr("Enter an amount between $1 and $100,000."); return; } try { getStripeEnvironment(); setCheckoutKey(Date.now()); } catch (x) { setErr((x as Error).message); } }}>
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((p) => (
                <Button key={p} type="button" variant={amount === String(p) ? "default" : "outline"} onClick={() => setAmount(String(p))}>${p}</Button>
              ))}
            </div>
            <div><Label htmlFor="amt">Amount (USD)</Label><Input id="amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div><Label htmlFor="dn">Your name (optional)</Label><Input id="dn" maxLength={80} value={donorName} onChange={(e) => setDonorName(e.target.value)} placeholder="Shown as Anonymous if blank" /></div>
            <div><Label htmlFor="msg">Message (optional)</Label><Textarea id="msg" maxLength={280} value={message} onChange={(e) => setMessage(e.target.value)} /></div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Donate {cents ? formatUsd(cents) : ""}</Button>
          </form>
        ) : (
          <div className="mt-6">
            <EmbeddedCheckoutProvider key={checkoutKey} stripe={getStripe()} options={options}>
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
            <Button variant="ghost" className="mt-3 w-full" onClick={() => setCheckoutKey(null)}>Change amount</Button>
          </div>
        )}
      </aside>
    </main>
  );
}
