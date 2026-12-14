# AGENTS.md

- Donations use Stripe embedded checkout with inline price_data; the webhook (src/routes/api/public/payments/webhook.ts) is the only writer of `donations`. Why: totals must reflect only confirmed payments.
- `nonprofits.raised_cents`/`donor_count` change only via the `apply_donation` trigger; a guard trigger resets them for client writes. Why: owners must not edit their own totals.
- Donation amount rules live in src/lib/donation-rules.ts and are shared by client and server validation. Why: one source of truth.
- PWA registration lives only in src/lib/pwa-registration.ts and is initialized by PwaManager; keep dev, iframe, Lovable preview and `?sw=off` guards intact. Why: app-shell caches must never stale the editor or previews.
- Offline caching uses vite-plugin-pwa generateSW with NetworkFirst HTML and CacheFirst only for same-origin hashed assets; auth, Supabase, Stripe, server functions and `/api` stay NetworkOnly. Why: donations and account data must never be served stale.
