import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Upvotes: one per signed-in person per nonprofit. Both queries fall back to "no upvotes" if the
 * table can't be read, so the rest of the site keeps working.
 */
export const upvoteCountsQuery = () =>
  queryOptions({
    queryKey: ["upvote-counts"],
    queryFn: async (): Promise<Record<string, number>> => {
      const { data, error } = await supabase.from("nonprofit_upvotes").select("nonprofit_id");
      if (error || !data) return {};
      const counts: Record<string, number> = {};
      for (const row of data) counts[row.nonprofit_id] = (counts[row.nonprofit_id] ?? 0) + 1;
      return counts;
    },
  });

export const myUpvotesQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["my-upvotes", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<string[]> => {
      if (!userId) return [];
      const { data, error } = await supabase.from("nonprofit_upvotes").select("nonprofit_id").eq("user_id", userId);
      if (error || !data) return [];
      return data.map((r) => r.nonprofit_id);
    },
  });

export async function setUpvote(nonprofitId: string, userId: string, on: boolean): Promise<void> {
  const res = on
    ? await supabase.from("nonprofit_upvotes").insert({ nonprofit_id: nonprofitId, user_id: userId })
    : await supabase.from("nonprofit_upvotes").delete().eq("nonprofit_id", nonprofitId).eq("user_id", userId);
  if (res.error) throw new Error(res.error.message);
}
