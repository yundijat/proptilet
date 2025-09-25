import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

async function getLoggedInUser(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("User not authenticated");
  }
  return userId;
}

export const initializePayment = mutation({
  args: {
    organizationId: v.id("organizations"),
    planId: v.string(),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify organization ownership
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Organization not found or access denied");
    }

    // Handle free plan
    if (args.planId === "free") {
      // Create or update subscription
      const existingSubscription = await ctx.db
        .query("subscriptions")
        .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
        .first();

      if (existingSubscription) {
        await ctx.db.patch(existingSubscription._id, {
          plan: "free",
          status: "active",
          currentPeriodStart: new Date().toISOString(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
          updatedAt: new Date().toISOString(),
        });
      } else {
        await ctx.db.insert("subscriptions", {
          organizationId: args.organizationId,
          plan: "free",
          status: "active",
          amount: 0,
          currency: "NGN",
          currentPeriodStart: new Date().toISOString(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      return { success: true };
    }

    // Check for pending payment instants not yet completed and return it.

    // const pendingPaymentIntents = await ctx.db
    //   .query("paymentIntents")
    //   .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
    //   .filter((q) => q.eq(q.field("status"), "pending") && q.eq(q.field("planId"), args.planId))
    //   .first();
    
    // if (pendingPaymentIntents) {
    //   return { reference: pendingPaymentIntents.reference };
    // }

    // For paid plans, generate payment reference
    const reference = `ph_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Store payment intent
    await ctx.db.insert("paymentIntents", {
      reference,
      organizationId: args.organizationId,
      planId: args.planId,
      amount: args.amount,
      currency: "NGN",
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return { reference };
  },
});

export const verifyPayment = mutation({
  args: {
    reference: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Find payment intent
    const paymentIntent = await ctx.db
      .query("paymentIntents")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .first();

    if (!paymentIntent) {
      throw new Error("Payment intent not found");
    }

    // Verify organization ownership
    const organization = await ctx.db.get(paymentIntent.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Access denied");
    }

    // Update payment intent status
    await ctx.db.patch(paymentIntent._id, {
      status: "completed",
      updatedAt: new Date().toISOString(),
    });

    // Create or update subscription
    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", paymentIntent.organizationId))
      .first();

    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

    if (existingSubscription) {
      await ctx.db.patch(existingSubscription._id, {
        plan: paymentIntent.planId as "free" | "pro" | "enterprise",
        status: "active",
        amount: paymentIntent.amount,
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: nextMonth.toISOString(),
        updatedAt: now.toISOString(),
      });
    } else {
      await ctx.db.insert("subscriptions", {
        organizationId: paymentIntent.organizationId,
        plan: paymentIntent.planId as "free" | "pro" | "enterprise",
        status: "active",
        amount: paymentIntent.amount,
        currency: "NGN",
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: nextMonth.toISOString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      });
    }

    return { success: true };
  },
});

export const getSubscription = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify organization ownership
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Access denied");
    }

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    return subscription;
  },
});

export const cancelSubscription = mutation({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify organization ownership
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Access denied");
    }

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (!subscription) {
      throw new Error("No active subscription found");
    }

    await ctx.db.patch(subscription._id, {
      status: "cancelled",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  },
});

// Additional subscription functions for webhook handling
export const getByOrganization = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify organization ownership
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Access denied");
    }

    return await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .first();
  },
});

export const getByPaystackCode = query({
  args: { paystackCode: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subscriptions")
      .withIndex("by_paystack_code", (q) => q.eq("paystackSubscriptionCode", args.paystackCode))
      .first();
  },
});

export const create = mutation({
  args: {
    organizationId: v.id("organizations"),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    status: v.union(v.literal("active"), v.literal("cancelled"), v.literal("expired"), v.literal("payment_failed")),
    amount: v.number(),
    currency: v.string(),
    currentPeriodStart: v.string(),
    currentPeriodEnd: v.string(),
    paystackSubscriptionCode: v.optional(v.string()),
    paystackCustomerCode: v.optional(v.string()),
    createdAt: v.string(),
    updatedAt: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("subscriptions", args);
  },
});

export const update = mutation({
  args: {
    subscriptionId: v.id("subscriptions"),
    organizationId: v.optional(v.id("organizations")),
    plan: v.optional(v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise"))),
    status: v.optional(v.union(v.literal("active"), v.literal("cancelled"), v.literal("expired"), v.literal("payment_failed"))),
    amount: v.optional(v.number()),
    currency: v.optional(v.string()),
    currentPeriodStart: v.optional(v.string()),
    currentPeriodEnd: v.optional(v.string()),
    paystackSubscriptionCode: v.optional(v.string()),
    paystackCustomerCode: v.optional(v.string()),
    updatedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const { subscriptionId, ...updateData } = args;
    await ctx.db.patch(subscriptionId, updateData);
    return { success: true };
  },
});

export const cancel = mutation({
  args: { subscriptionId: v.id("subscriptions") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.subscriptionId, {
      status: "cancelled",
      updatedAt: new Date().toISOString(),
    });
    return { success: true };
  },
});

export const updateStatus = mutation({
  args: {
    subscriptionId: v.id("subscriptions"),
    status: v.union(v.literal("active"), v.literal("cancelled"), v.literal("expired"), v.literal("payment_failed")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.subscriptionId, {
      status: args.status,
      updatedAt: new Date().toISOString(),
    });
    return { success: true };
  },
});
