import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShareLink } from "@/components/ShareLink";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES } from "@/lib/nonprofits";
import { formatUsd } from "@/lib/donation-rules";
import { requireOnline } from "@/lib/connectivity";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My nonprofit — GiveCommons" },
      { name: "description", content: "Manage your nonprofit profile on GiveCommons." },
      { property: "og:title", content: "My nonprofit — GiveCommons" },
      { property: "og:description", content: "Manage your nonprofit profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

type Form = { name: string; tagline: string; description: string; category: string; location: string; website: string; image_url: string; goal: string };
const empty: Form = { name: "", tagline: "", description: "", category: "Community", location: "", website: "", image_url: "", goal: "10000" };

function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [orgId, setOrgId] = useState<string | null>(null);
  const [raised, setRaised] = useState(0);
  const [form, setForm] = useState<Form>(empty);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { void navigate({ to: "/auth" }); return; }
    void supabase.from("nonprofits").select("*").eq("owner_id", user.id).maybeSingle().then(({ data }) => {
      if (!data) return;
      setOrgId(data.id); setRaised(data.raised_cents);
      setForm({ name: data.name, tagline: data.tagline, description: data.description, category: data.category, location: data.location, website: data.website ?? "", image_url: data.image_url ?? "", goal: String(data.goal_cents / 100) });
    });
  }, [user, loading, navigate]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!requireOnline("save your profile")) return;
    if (!user) return;
    const goal = Math.round(Number(form.goal) * 100);
    if (!Number.isFinite(goal) || goal < 100) return void toast.error("Enter a fundraising goal of at least $1.");
    setBusy(true);
    const row = { owner_id: user.id, name: form.name.trim(), tagline: form.tagline.trim(), description: form.description.trim(), category: form.category, location: form.location.trim(), website: form.website.trim() || null, image_url: form.image_url.trim() || null, goal_cents: goal };
    const res = orgId
      ? await supabase.from("nonprofits").update(row).eq("id", orgId).select("id").single()
      : await supabase.from("nonprofits").insert(row).select("id").single();
    setBusy(false);
    if (res.error) return void toast.error(res.error.message);
    setOrgId(res.data.id);
    await qc.invalidateQueries({ queryKey: ["nonprofits"] });
    await qc.invalidateQueries({ queryKey: ["nonprofit", res.data.id] });
    toast.success(orgId ? "Profile updated" : "Your nonprofit is live!");
  }

  if (loading || !user) return null;

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl">{orgId ? "Your nonprofit" : "Create your profile"}</h1>
          {orgId && <p className="mt-2 text-lg text-foreground/80"><span className="rounded-md bg-sun-soft px-2 py-0.5 font-semibold text-sun-foreground">{formatUsd(raised)}</span> raised so far</p>}
        </div>
        {orgId && <Button asChild variant="outline"><Link to="/nonprofits/$id" params={{ id: orgId }}>View public page</Link></Button>}
      </div>
      {orgId && <ShareLink nonprofitId={orgId} name={form.name || "my nonprofit"} />}
      <form data-online-action="save your profile" onSubmit={save} className="mt-8 space-y-5">
        <div><Label htmlFor="name">Nonprofit name</Label><Input id="name" required maxLength={100} value={form.name} onChange={set("name")} /></div>
        <div><Label htmlFor="tagline">One-line mission</Label><Input id="tagline" required maxLength={160} value={form.tagline} onChange={set("tagline")} /></div>
        <div><Label htmlFor="desc">Your story</Label><Textarea id="desc" rows={8} required value={form.description} onChange={set("description")} placeholder="Who you serve, what donations pay for, the impact so far…" /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="cat">Cause</Label>
            <select id="cat" value={form.category} onChange={set("category")} className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><Label htmlFor="loc">Location</Label><Input id="loc" value={form.location} onChange={set("location")} placeholder="City, Country" /></div>
          <div><Label htmlFor="goal">Fundraising goal (USD)</Label><Input id="goal" inputMode="decimal" required value={form.goal} onChange={set("goal")} /></div>
          <div><Label htmlFor="web">Website</Label><Input id="web" type="url" value={form.website} onChange={set("website")} placeholder="https://" /></div>
        </div>
        <div><Label htmlFor="img">Cover image link</Label><Input id="img" type="url" value={form.image_url} onChange={set("image_url")} placeholder="https://… (a photo of your work)" /></div>
        <Button type="submit" size="lg" disabled={busy}>{orgId ? "Save changes" : "Publish profile"}</Button>
      </form>
    </main>
  );
}
