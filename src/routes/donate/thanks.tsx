import type { CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/donate/thanks")({
  validateSearch: (s: Record<string, unknown>): { org?: string } => (typeof s["org"] === "string" ? { org: s["org"] } : {}),
  head: () => ({
    meta: [
      { title: "Thank you — GiveCommons" },
      { name: "description", content: "Thank you for your donation." },
      { property: "og:title", content: "Thank you — GiveCommons" },
      { property: "og:description", content: "Thank you for your donation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Thanks,
});

function Thanks() {
  const { org } = Route.useSearch();
  return (
    <main className="mx-auto max-w-xl px-6 py-20 md:py-28">
      <div aria-hidden className="relative mb-8 size-20 overflow-hidden rounded-[1.4rem] bg-primary">
        <div className="fill-layer border-t-4 border-sun-soft bg-sun" style={{ "--fill": 100 } as CSSProperties} />
      </div>
      <h1 className="text-5xl md:text-6xl">Thank you.</h1>
      <p className="mt-5 max-w-lg text-lg leading-relaxed text-foreground/80">Your donation went through. A receipt is on its way to your email, and the nonprofit's total will update in a moment.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {org && <Button asChild><Link to="/nonprofits/$id" params={{ id: org }}>Back to nonprofit</Link></Button>}
        <Button asChild variant="outline"><Link to="/">Explore more causes</Link></Button>
      </div>
    </main>
  );
}
