import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { registerAppServiceWorker } from "@/lib/pwa-registration";

export function PwaManager() {
  const [refresh, setRefresh] = useState<(() => void) | null>(null);

  useEffect(() => {
    let active = true;
    void registerAppServiceWorker((update) => {
      if (active) setRefresh(() => update);
    }).catch(() => {
      // The app remains fully usable online if installation or caching is unavailable.
      if (active) setRefresh(null);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!refresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-[calc(1rem_+_env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-lg sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="font-display text-lg font-extrabold">Update available — refresh</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          A newer version of GiveCommons is ready.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="ghost" onClick={() => setRefresh(null)}>
          Not now
        </Button>
        <Button onClick={refresh}>Refresh</Button>
      </div>
    </div>
  );
}
