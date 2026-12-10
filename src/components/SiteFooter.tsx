import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
        <p>GiveCommons. Donations are processed securely by Stripe.</p>
        <Link to="/auth" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
          List your nonprofit
        </Link>
      </div>
    </footer>
  );
}
