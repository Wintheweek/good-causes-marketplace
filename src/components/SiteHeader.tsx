import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { requireOnline } from "@/lib/connectivity";

/** A small tile that is half full: the product's idea in one mark. */
function Mark() {
  return (
    <span aria-hidden className="relative block size-8 overflow-hidden rounded-[0.6rem] bg-primary">
      <span className="absolute inset-x-0 bottom-0 h-[55%] bg-sun" />
    </span>
  );
}

export function SiteHeader() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold sm:gap-2.5 sm:text-2xl tracking-tight">
          <Mark />
          GiveCommons
        </Link>
        <nav className="flex items-center gap-2" aria-label="Main">
          {user ? (
            <>
              <Button asChild variant="ghost"><Link to="/dashboard">My nonprofit</Link></Button>
              <Button variant="outline" onClick={async () => {
                if (!requireOnline("sign out")) return;
                await supabase.auth.signOut();
                void navigate({ to: "/" });
              }}>Sign out</Button>
            </>
          ) : (
            <Button asChild><Link to="/auth">List your nonprofit</Link></Button>
          )}
        </nav>
      </div>
    </header>
  );
}
