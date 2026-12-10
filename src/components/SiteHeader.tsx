import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="border-b border-border/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link to="/" className="font-serif text-2xl font-bold text-primary">
          Give<span className="text-accent">Commons</span>
        </Link>
        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="ghost"><Link to="/dashboard">My nonprofit</Link></Button>
              <Button variant="outline" onClick={async () => { await supabase.auth.signOut(); void navigate({ to: "/" }); }}>Sign out</Button>
            </>
          ) : (
            <Button asChild><Link to="/auth">List your nonprofit</Link></Button>
          )}
        </nav>
      </div>
    </header>
  );
}
