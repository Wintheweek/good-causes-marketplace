# AGENTS.md

- Donations use Stripe embedded checkout with inline price_data; the webhook (src/routes/api/public/payments/webhook.ts) is the only writer of `donations`. Why: totals must reflect only confirmed payments.
- `nonprofits.raised_cents`/`donor_count` change only via the `apply_donation` trigger; a guard trigger resets them for client writes. Why: owners must not edit their own totals.
- Donation amount rules live in src/lib/donation-rules.ts and are shared by client and server validation. Why: one source of truth.
