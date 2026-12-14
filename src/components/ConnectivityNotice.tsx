import { useEffect } from "react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { requireOnline } from "@/lib/connectivity";

export function ConnectivityNotice() {
  const online = useOnlineStatus();

  useEffect(() => {
    // Capture at the root so offline actions are guarded even while a cached route is hydrating.
    const guard = (event: Event) => {
      if (navigator.onLine || !(event.target instanceof Element)) return;
      const action = event.target
        .closest("[data-online-action]")
        ?.getAttribute("data-online-action");
      if (!action) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      requireOnline(action);
    };
    document.addEventListener("submit", guard, true);
    return () => document.removeEventListener("submit", guard, true);
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      className="bg-sun-soft px-4 py-3 text-center text-sm font-medium text-sun-foreground"
    >
      You're offline. Saved pages still work; live data, searches and donations need an internet
      connection.
    </div>
  );
}
