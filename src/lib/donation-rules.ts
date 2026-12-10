export const MIN_DONATION_CENTS = 100;
export const MAX_DONATION_CENTS = 10_000_000;

export function dollarsToCents(input: string): number | null {
  const n = Number(input);
  if (!Number.isFinite(n)) return null;
  const cents = Math.round(n * 100);
  if (cents < MIN_DONATION_CENTS || cents > MAX_DONATION_CENTS) return null;
  return cents;
}

export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
}

export function progressPercent(raised: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((raised / goal) * 100));
}
