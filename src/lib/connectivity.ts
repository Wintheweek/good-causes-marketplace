import { toast } from "sonner";

/** Block connection-dependent actions with one consistent, friendly explanation. */
export function requireOnline(action: string): boolean {
  if (typeof navigator === "undefined" || navigator.onLine) return true;
  toast.error(`You're offline. Connect to the internet to ${action}.`, { id: "offline-action" });
  return false;
}
