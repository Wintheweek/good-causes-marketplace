import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const CATEGORIES = ["Community", "Education", "Environment", "Health", "Hunger", "Animals", "Arts", "Housing"] as const;

export const nonprofitsQuery = () =>
  queryOptions({
    queryKey: ["nonprofits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("nonprofits")
        .select("id, name, tagline, category, location, image_url, goal_cents, raised_cents, donor_count")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const nonprofitQuery = (id: string) =>
  queryOptions({
    queryKey: ["nonprofit", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("nonprofits").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      const { data: donations } = await supabase
        .from("donations")
        .select("id, amount_cents, donor_name, message, created_at")
        .eq("nonprofit_id", id)
        .order("created_at", { ascending: false })
        .limit(10);
      return { org: data, donations: donations ?? [] };
    },
  });
