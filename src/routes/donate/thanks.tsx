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
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-5xl font-bold text-primary">Thank you.</h1>
      <p className="mt-4 text-lg text-muted-foreground">Your donation went through. A receipt is on its way to your email, and the nonprofit's total will update in a moment.</p>
      <div className="mt-8 flex justify-center gap-3">
        {org && <Button asChild><Link to="/nonprofits/$id" params={{ id: org }}>Back to nonprofit</Link></Button>}
        <Button asChild variant="outline"><Link to="/">Explore more causes</Link></Button>
      </div>
    </main>
  );
}
