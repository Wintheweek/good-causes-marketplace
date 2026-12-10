import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_DONATION_CENTS, MIN_DONATION_CENTS } from "./donation-rules";

const input = z.object({
  nonprofitId: z.string().uuid(),
  amountInCents: z.number().int().min(MIN_DONATION_CENTS).max(MAX_DONATION_CENTS),
  donorName: z.string().trim().max(80).optional(),
  message: z.string().trim().max(280).optional(),
  returnUrl: z.string().url(),
  environment: z.enum(["sandbox", "live"]),
});

export const createDonationCheckout = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<{ clientSecret: string } | { error: string }> => {
    const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: org } = await supabaseAdmin
      .from("nonprofits").select("id, name").eq("id", data.nonprofitId).maybeSingle();
    if (!org) return { error: "This nonprofit could not be found." };
    try {
      const stripe = createStripeClient(data.environment);
      const description = `Donation to ${org.name}`;
      const session = await stripe.checkout.sessions.create({
        line_items: [{
          price_data: { currency: "usd", product_data: { name: description }, unit_amount: data.amountInCents },
          quantity: 1,
        }],
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        payment_intent_data: { description },
        metadata: {
          nonprofit_id: org.id,
          donor_name: data.donorName || "Anonymous",
          message: data.message ?? "",
        },
      });
      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });
