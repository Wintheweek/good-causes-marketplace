import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** The public link to a nonprofit's page, with one-tap copy and share for creators. */
export function ShareLink({ nonprofitId, name }: { nonprofitId: string; name: string }) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setOrigin(window.location.origin);
    setCanShare(typeof navigator.share === "function");
  }, []);
  const url = `${origin}/nonprofits/${nonprofitId}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Press and hold the link to copy it.");
    }
  }

  return (
    <section aria-labelledby="share-link" className="mt-8 rounded-[1.5rem] border border-border bg-card p-5">
      <h2 id="share-link" className="text-xl">Your link</h2>
      <p className="mt-1 text-sm text-muted-foreground">Share this link anywhere. Anyone who opens it can give to you straight away.</p>
      <input
        readOnly
        aria-label="Your public link"
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-4 h-11 w-full rounded-xl border border-input bg-muted px-4 text-base"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="lg" onClick={copy} className="flex-1 sm:flex-none">
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? "Copied" : "Copy link"}
        </Button>
        {canShare && (
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => void navigator.share({ title: name, text: `Support ${name} on GiveCommons`, url }).catch(() => undefined)}
          >
            <Share2 aria-hidden /> Share
          </Button>
        )}
        <Button asChild size="lg" variant="outline" className="flex-1 sm:flex-none">
          <a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden /> Open page</a>
        </Button>
      </div>
    </section>
  );
}
