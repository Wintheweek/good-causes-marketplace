const PROJECT_ID = "e6255900-10fa-43ff-9d7e-de966a80f6c3";
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const HOST_SUFFIXES = ["lovable.app", "gpt-eng.com", "gptengineer.run"];

type RegistrationContext = {
  prod: boolean;
  hostname: string;
  iframe: boolean;
  swDisabled: boolean;
};

/** Pure guard kept separate so preview safety can be tested without a browser worker. */
export function canRegisterServiceWorker({
  prod,
  hostname,
  iframe,
  swDisabled,
}: RegistrationContext): boolean {
  if (!prod || iframe || swDisabled) return false;

  const host = hostname.toLowerCase();
  const firstLabel = host.split(".")[0] ?? "";
  const isLovableHost = HOST_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`),
  );
  if (isLovableHost && PREVIEW_LABEL.test(firstLabel)) return false;
  if (HOST_SUFFIXES.some((suffix) => host === `project--${PROJECT_ID}-dev.${suffix}`)) return false;
  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return false;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return false;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return false;

  return true;
}

function isAppWorker(registration: ServiceWorkerRegistration): boolean {
  return [registration.active, registration.installing, registration.waiting].some(
    (worker) => worker !== null && new URL(worker.scriptURL).pathname === "/sw.js",
  );
}

async function unregisterAppServiceWorkers(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations.filter(isAppWorker).map((registration) => registration.unregister()),
  );
}

async function cacheCurrentPage(registration: ServiceWorkerRegistration): Promise<void> {
  if (window.location.pathname.startsWith("/~oauth")) return;
  try {
    // This is the default Workbox runtime cache used by the navigation route.
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    if (!(await cache.match(window.location.pathname))) {
      await cache.add(window.location.pathname);
    }
  } catch {
    // A failed warm-up must not prevent the app or its worker from starting.
  }
}

let registrationPromise: Promise<ServiceWorkerRegistration> | null = null;

/** The app's only service-worker registrar. Updates activate only after the user chooses Refresh. */
export async function registerAppServiceWorker(
  onUpdate: (refresh: () => void) => void,
): Promise<ServiceWorkerRegistration | undefined> {
  const allowed = canRegisterServiceWorker({
    prod: import.meta.env.PROD,
    hostname: window.location.hostname,
    iframe: window.self !== window.top,
    swDisabled: new URLSearchParams(window.location.search).get("sw") === "off",
  });

  if (!allowed) {
    await unregisterAppServiceWorkers();
    return undefined;
  }
  if (registrationPromise) return registrationPromise;

  registrationPromise = (async () => {
    let reloading = false;
    let updateOffered = false;

    const offerUpdate = () => {
      if (updateOffered || !registration.waiting || !navigator.serviceWorker.controller) return;
      updateOffered = true;
      onUpdate(() => {
        const waiting = registration.waiting;
        if (!waiting) {
          window.location.reload();
          return;
        }
        reloading = true;
        waiting.postMessage({ type: "SKIP_WAITING" });
      });
    };

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloading) window.location.reload();
    });

    const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    offerUpdate();
    registration.addEventListener("updatefound", () => {
      const installing = registration.installing;
      installing?.addEventListener("statechange", () => {
        if (installing.state === "installed") offerUpdate();
      });
    });

    await cacheCurrentPage(registration);
    return registration;
  })();

  try {
    return await registrationPromise;
  } catch (error) {
    registrationPromise = null;
    throw error;
  }
}
