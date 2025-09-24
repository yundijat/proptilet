import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx } from "./_generated/server";

async function getLoggedInUserWithOrg(ctx: QueryCtx) {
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

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Get all properties for this organization
    const properties = await ctx.db
      .query("properties")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.eq(q.field("isArchived"), false))
      .collect();
    
    // Get all units for these properties
    const allUnits = await Promise.all(
      properties.map(async (property) => {
        return await ctx.db
          .query("units")
          .withIndex("by_property", (q) => q.eq("propertyId", property._id))
          .collect();
      })
    );
    
    const units = allUnits.flat();
    const occupiedUnits = units.filter(unit => unit.isOccupied).length;
    const totalUnits = units.length;
    const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
    
    // Get this month's revenue
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const thisMonthPayments = await ctx.db
      .query("payments")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "paid"),
          q.gte(q.field("paidDate"), thisMonthStart.toISOString().split('T')[0]),
          q.lte(q.field("paidDate"), thisMonthEnd.toISOString().split('T')[0])
        )
      )
      .collect();
    
    const thisMonthRevenue = thisMonthPayments.reduce((sum, payment) => sum + payment.amount, 0);
    
    // Get overdue payments count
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
    
    return {
      totalProperties: properties.length,
      occupancyRate,
      thisMonthRevenue,
      overduePayments: overduePayments.length,
    };
  },
});

export const getRecentActivity = query({
  args: {},
  handler: async (ctx) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Get recent payments
    const recentPayments = await ctx.db
      .query("payments")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.eq(q.field("status"), "paid"))
      .order("desc")
      .take(10);
    
    // Get recent leases
    const recentLeases = await ctx.db
      .query("leases")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .order("desc")
      .take(5);
    
    const activities = [];
    
    // Add payment activities
    for (const payment of recentPayments) {
      const tenant = await ctx.db.get(payment.tenantId);
      const property = await ctx.db.get(payment.propertyId);
      const unit = await ctx.db
        .query("units")
        .withIndex("by_property", (q) => q.eq("propertyId", payment.propertyId))
        .first();
      
      if (tenant && property) {
        activities.push({
          type: "payment",
          description: `Payment received from ${tenant.firstName} ${tenant.lastName}`,
          property: property.name,
          unit: unit?.unitNumber,
          amount: payment.amount,
          date: payment.paidDate || payment.dueDate,
        });
      }
    }
    
    // Add lease activities
    for (const lease of recentLeases) {
      const tenant = await ctx.db.get(lease.tenantId);
      const property = await ctx.db.get(lease.propertyId);
      const unit = await ctx.db.get(lease.unitId);
      
      if (tenant && property && unit) {
        activities.push({
          type: "lease",
          description: `New lease signed with ${tenant.firstName} ${tenant.lastName}`,
          property: property.name,
          unit: unit.unitNumber,
          amount: lease.monthlyRent,
          date: lease.startDate,
        });
      }
    }
    
    // Sort by date and return top 10
    return activities
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  },
});
