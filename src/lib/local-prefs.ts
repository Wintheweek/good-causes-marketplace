/**
 * Tiny on-device preferences for "Suggested for you". Nothing here is sent to a server:
 * the city and recent searches stay in this browser's local storage.
 */
const CITY_KEY = "givecommons:city";
const SEARCHES_KEY = "givecommons:searches";
const MAX_SEARCHES = 5;

function read(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode); suggestions just fall back to popular.
  }
}

export function getCity(): string {
  return read(CITY_KEY) ?? "";
}

export function setCity(city: string): void {
  write(CITY_KEY, city.trim().slice(0, 60));
}

export function getRecentSearches(): string[] {
  try {
    const parsed: unknown = JSON.parse(read(SEARCHES_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string").slice(0, MAX_SEARCHES) : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(term: string): void {
  const clean = term.trim().slice(0, 60);
  if (clean.length < 2) return;
  const next = [clean, ...getRecentSearches().filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, MAX_SEARCHES);
  write(SEARCHES_KEY, JSON.stringify(next));
}
