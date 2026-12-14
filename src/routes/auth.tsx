import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { requireOnline } from "@/lib/connectivity";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — GiveCommons" },
      { name: "description", content: "Sign in or create an account to list your nonprofit on GiveCommons." },
      { property: "og:title", content: "Sign in — GiveCommons" },
      { property: "og:description", content: "List your nonprofit on GiveCommons." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!requireOnline(mode === "signup" ? "create an account" : "sign in")) return;
    setBusy(true);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/dashboard` } });
      setBusy(false);
      if (error) return void toast.error(error.message);
      if (data.session) void navigate({ to: "/dashboard" }); else setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return void toast.error(error.message);
      void navigate({ to: "/dashboard" });
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 md:py-24">
      <h1 className="text-4xl md:text-5xl">{mode === "signup" ? "List your nonprofit" : "Welcome back"}</h1>
      <p className="mt-3 text-lg leading-relaxed text-foreground/80">{mode === "signup" ? "Create an account to publish your profile and start receiving donations." : "Sign in to manage your nonprofit profile."}</p>
      {sent ? (
        <p className="mt-8 rounded-2xl border-l-4 border-sun bg-sun-soft p-5 text-sun-foreground">Check your email to confirm your account, then come back and sign in.</p>
      ) : (
        <form data-online-action={mode === "signup" ? "create an account" : "sign in"} onSubmit={submit} className="mt-8 space-y-5 rounded-[1.75rem] border border-border bg-card p-6">
          <div><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>{mode === "signup" ? "Create account" : "Sign in"}</Button>
        </form>
      )}
      <button type="button" className="mt-6 text-sm font-medium text-primary underline underline-offset-4" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setSent(false); }}>
        {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
      </button>
    </main>
  );
}
