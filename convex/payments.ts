import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";

async function getLoggedInUserWithOrg(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("User not authenticated");
  }

  // Get user's organization membership
  const membership = await ctx.db
    .query("organizationMembers")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .filter((q) => q.eq(q.field("status"), "active"))
    .first();

  if (!membership) {
    throw new Error("No organization found for user");
  }

  const organization = await ctx.db.get(membership.organizationId);
  if (!organization) {
    throw new Error("Organization not found");
  }

  return { userId, organization, userRole: membership.role, permissions: membership.permissions };
}

export const list = query({
  args: { 
    status: v.optional(v.union(v.literal("pending"), v.literal("paid"), v.literal("overdue"))),
    propertyId: v.optional(v.id("properties")),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    let payments = await ctx.db
      .query("payments")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .collect();
    
    // Filter by status if provided
    if (args.status) {
      payments = payments.filter(payment => payment.status === args.status);
    }
    
    // Filter by property if provided
    if (args.propertyId) {
      payments = payments.filter(payment => payment.propertyId === args.propertyId);
    }
    
    // Filter overdue payments (status will be updated by a separate mutation)
    const today = new Date().toISOString().split('T')[0];
    const updatedPayments = payments.map(payment => {
      if (payment.status === "pending" && payment.dueDate < today) {
        return { ...payment, status: "overdue" as const };
      }
      return payment;
    });
    
    // Get tenant and property details
    const paymentsWithDetails = await Promise.all(
      updatedPayments.map(async (payment) => {
        const tenant = await ctx.db.get(payment.tenantId);
        const property = await ctx.db.get(payment.propertyId);
        const lease = await ctx.db.get(payment.leaseId);
        
        return {
          ...payment,
          tenant,
          property,
          lease,
        };
      })
    );
    
    return paymentsWithDetails.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  },
});

export const markAsPaid = mutation({
  args: { 
    id: v.id("payments"),
    paidDate: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const payment = await ctx.db.get(args.id);
    
    if (!payment || payment.organizationId !== organization._id) {
      throw new Error("Payment not found or access denied");
    }
    
    const paidDate = args.paidDate || new Date().toISOString().split('T')[0];
    
    await ctx.db.patch(args.id, {
      status: "paid",
      paidDate,
      notes: args.notes,
    });
  },
});

export const getRevenueSummary = query({
  args: { 
    year: v.optional(v.number()),
    propertyId: v.optional(v.id("properties")),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const year = args.year || new Date().getFullYear();
    
    let payments = await ctx.db
      .query("payments")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.eq(q.field("status"), "paid"))
      .collect();
    
    // Filter by property if provided
    if (args.propertyId) {
      payments = payments.filter(payment => payment.propertyId === args.propertyId);
    }
    
    // Filter by year
    const yearPayments = payments.filter(payment => {
      if (!payment.paidDate) return false;
      const paymentYear = new Date(payment.paidDate).getFullYear();
      return paymentYear === year;
    });
    
    // Calculate monthly totals
    const monthlyTotals = Array(12).fill(0);
    let totalRevenue = 0;
    
    yearPayments.forEach(payment => {
      if (payment.paidDate) {
        const month = new Date(payment.paidDate).getMonth();
        monthlyTotals[month] += payment.amount;
        totalRevenue += payment.amount;
      }
    });
    
    // Get outstanding balance
    const outstandingPayments = await ctx.db
      .query("payments")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.or(q.eq(q.field("status"), "pending"), q.eq(q.field("status"), "overdue")))
      .collect();
    
    const outstandingBalance = outstandingPayments
      .filter(payment => args.propertyId ? payment.propertyId === args.propertyId : true)
      .reduce((sum, payment) => sum + payment.amount, 0);
    
    return {
      year,
      monthlyTotals,
      totalRevenue,
      outstandingBalance,
      totalPayments: yearPayments.length,
    };
  },
});

export const getOverduePayments = query({
  args: {},
  handler: async (ctx) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const today = new Date().toISOString().split('T')[0];
    
    const overduePayments = await ctx.db
      .query("payments")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => 
        q.and(
          q.or(q.eq(q.field("status"), "pending"), q.eq(q.field("status"), "overdue")),
          q.lt(q.field("dueDate"), today)
        )
      )
      .collect();
    
    // Get tenant and property details
    const paymentsWithDetails = await Promise.all(
      overduePayments.map(async (payment) => {
        const tenant = await ctx.db.get(payment.tenantId);
        const property = await ctx.db.get(payment.propertyId);
        
        return {
          ...payment,
          status: payment.status === "pending" ? "overdue" as const : payment.status,
          tenant,
          property,
        };
      })
    );
    
    return paymentsWithDetails;
  },
});
