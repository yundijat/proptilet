"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";

export const send = action({
  args: {
    to: v.string(),
    subject: v.string(),
    text: v.optional(v.string()),
    html: v.optional(v.string()),
    from: v.optional(v.string()),
  },
  returns: v.object({ ok: v.boolean(), id: v.optional(v.string()) }),
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    const defaultFrom = process.env.RESEND_FROM || "Proptilet <noreply@proptilet.com>";
    if (!apiKey) {
      console.error("RESEND_API_KEY missing");
      return { ok: false };
    }

    const body = {
      from: args.from || defaultFrom,
      to: args.to,
      subject: args.subject,
      text: args.text,
      html: args.html,
    } as Record<string, unknown>;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Resend error", response.status, errText);
      return { ok: false };
    }

    const json = (await response.json()) as { id?: string };
    return { ok: true, id: json.id };
  },
});


