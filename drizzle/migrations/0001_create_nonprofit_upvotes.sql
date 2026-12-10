-- Upvotes: one row per person per nonprofit, with public counts and self-only writes.

CREATE TABLE public.nonprofit_upvotes (
  nonprofit_id uuid NOT NULL REFERENCES public.nonprofits(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (nonprofit_id, user_id)
);

CREATE INDEX nonprofit_upvotes_user_id_idx ON public.nonprofit_upvotes (user_id);

GRANT SELECT ON public.nonprofit_upvotes TO anon, authenticated;
GRANT INSERT, DELETE ON public.nonprofit_upvotes TO authenticated;
GRANT ALL ON public.nonprofit_upvotes TO service_role;

ALTER TABLE public.nonprofit_upvotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can see upvotes"
  ON public.nonprofit_upvotes FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can upvote as themselves"
  ON public.nonprofit_upvotes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can undo their own upvotes"
  ON public.nonprofit_upvotes FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));