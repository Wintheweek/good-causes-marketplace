# GiveCommons

A giving marketplace where nonprofits share their story and anyone can fund them in a few taps. Built phone-first.

**The idea:** every nonprofit is a tile that fills with marigold as donations arrive. Progress is the main visual on the whole site, from the home page gauge to each card.

## What you can do

**As a donor**
- Search by name, cause or city, and filter by cause
- See "Suggested for you" based on a city you save and your recent searches (kept only in your browser)
- Open a nonprofit, tap $10, $25, $50 or $100 (or type an amount), add your name and a note, or give anonymously
- Pay by card with Stripe checkout and get a receipt by email
- Upvote nonprofits you recommend (sign-in required, one vote per person)

**As a nonprofit**
- Create an account and publish a profile: story, cause, location, goal, cover image
- Copy or share your public link from the dashboard
- Watch your total and supporters update as confirmed payments arrive

## How it is built

- TanStack Start (React 19) with TanStack Router and Query
- Tailwind CSS v4 with a small design system in `src/styles.css`
- Supabase for the database and auth, with row level security on every table
- Stripe embedded checkout; the webhook is the only thing that writes donations, so totals only ever reflect confirmed payments
- Vitest for the donation rules and the suggestion logic
- Fonts: Bricolage Grotesque, Unbounded and Public Sans

## Trust by design

- Raised totals and donor counts are changed only by a database trigger when a donation is recorded. Nonprofit owners cannot edit their own totals.
- Donation amount rules live in one file, `src/lib/donation-rules.ts`, shared by the browser and the server.
- Upvotes are public to read but each person can only add or remove their own.

## Demo data

The sample nonprofits are marked "(demo)" and their donations are seed data, not real payments. Delete the demo owner account in the database and they all go away.

## Run it locally

```sh
bun install
bun run dev
```

Other scripts: `bun run build`, `bun run test`, `bun run lint`.

Built with [Lovable](https://lovable.dev). Changes pushed to `main` sync back into the Lovable editor.
