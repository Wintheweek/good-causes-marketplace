import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { addRecentSearch } from "@/lib/local-prefs";
import { requireOnline } from "@/lib/connectivity";

type Props = {
  /** The current search from the URL. */
  query: string;
  category?: string | undefined;
  /** "hero" sits on the blue hero band; "page" sits on the paper background. */
  tone?: "hero" | "page";
  id?: string;
};

export function SearchBar({ query, category, tone = "page", id = "search" }: Props) {
  const navigate = useNavigate();
  const [term, setTerm] = useState(query);
  useEffect(() => setTerm(query), [query]);

  return (
    <form
      role="search"
      data-online-action="search live nonprofits"
      className="flex w-full max-w-xl gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!requireOnline("search live nonprofits")) return;
        const clean = term.trim();
        addRecentSearch(clean);
        void navigate({ to: "/", search: { ...(clean && { q: clean }), ...(category && { category }) }, hash: "browse" });
      }}
    >
      <label htmlFor={id} className="sr-only">Search nonprofits by name, cause or city</label>
      <div className="relative flex-1">
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          id={id}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search by name, cause or city"
          className={`h-12 w-full rounded-xl border bg-card pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground ${
            tone === "hero" ? "border-transparent focus-visible:outline-white" : "border-input"
          }`}
        />
      </div>
      <button
        type="submit"
        className="h-12 shrink-0 rounded-xl bg-sun px-5 text-base font-semibold text-sun-foreground hover:bg-sun/85"
      >
        Search
      </button>
    </form>
  );
}
