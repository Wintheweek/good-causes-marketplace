import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowBigUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { myUpvotesQuery, setUpvote, upvoteCountsQuery } from "@/lib/upvotes";
import { requireOnline } from "@/lib/connectivity";

export function UpvoteButton({ nonprofitId }: { nonprofitId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const counts = useQuery(upvoteCountsQuery());
  const mine = useQuery(myUpvotesQuery(user?.id));
  const count = counts.data?.[nonprofitId] ?? 0;
  const active = mine.data?.includes(nonprofitId) ?? false;

  const toggle = useMutation({
    mutationFn: () => setUpvote(nonprofitId, user!.id, !active),
    onSuccess: async () => {
      await Promise.all([qc.invalidateQueries({ queryKey: ["upvote-counts"] }), qc.invalidateQueries({ queryKey: ["my-upvotes"] })]);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="flex items-center gap-3">
      <Button
        type="button"
        variant={active ? "default" : "outline"}
        aria-pressed={active}
        disabled={toggle.isPending}
        className="h-11 gap-1.5 px-4"
        onClick={() => {
          if (!requireOnline("upvote")) return;
          if (!user) {
            toast("Sign in to upvote a nonprofit.");
            void navigate({ to: "/auth" });
            return;
          }
          toggle.mutate();
        }}
      >
        <ArrowBigUp className={active ? "fill-current" : ""} aria-hidden />
        {active ? "Upvoted" : "Upvote"}
        <span className="rounded-md bg-foreground/10 px-1.5 text-sm tabular-nums">{count}</span>
      </Button>
      <p className="text-sm text-muted-foreground">
        {count === 0 ? "Be the first to upvote." : `${count} ${count === 1 ? "person" : "people"} recommend this nonprofit.`}
      </p>
    </div>
  );
}
