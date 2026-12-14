import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function ConnectionError({ children }: { children: ReactNode }) {
  const online = useOnlineStatus();

  if (online) return <p className="p-10 text-center">{children}</p>;

  return (
    <main className="mx-auto max-w-lg px-6 py-20 text-center">
      <h1 className="text-4xl">You're offline</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
        This live page isn't saved for offline use yet. Reconnect to the internet, then try again.
      </p>
      <Button className="mt-6" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </main>
  );
}
