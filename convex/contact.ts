import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const submit = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    company: v.optional(v.string()),
    phone: v.optional(v.string()),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const contactId = await ctx.db.insert("contactSubmissions", {
      ...args,
      status: "new",
      createdAt: new Date().toISOString(),
    });

    // TODO: Send email notification to admin
    // You can integrate with email service here

    return contactId;
  },
});
