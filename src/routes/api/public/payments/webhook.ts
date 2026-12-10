import { createFileRoute } from "@tanstack/react-router";
import type { StripeEnv } from "@/lib/stripe.server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function recordDonation(session: any, env: StripeEnv) {
  const nonprofitId = session.metadata?.nonprofit_id;
  if (!nonprofitId || !session.amount_total) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("donations").upsert(
    {
      nonprofit_id: nonprofitId,
      amount_cents: session.amount_total,
      donor_name: session.metadata?.donor_name || "Anonymous",
      message: session.metadata?.message || null,
      stripe_session_id: session.id,
      environment: env,
    },
    { onConflict: "stripe_session_id", ignoreDuplicates: true },
  );
  if (error) throw error;
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          return Response.json({ received: true, ignored: "invalid env" });
        }
        const env: StripeEnv = rawEnv;
        try {
          const { verifyWebhook } = await import("@/lib/stripe.server");
          const event = await verifyWebhook(request, env);
          const session = event.data.object;
          if (event.type === "checkout.session.completed" && session.payment_status !== "unpaid") {
            await recordDonation(session, env);
          } else if (event.type === "checkout.session.async_payment_succeeded") {
            await recordDonation(session, env);
          }
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
