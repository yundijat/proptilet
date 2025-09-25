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

export const listByProperty = query({
  args: { propertyId: v.id("properties") },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Verify property ownership
    const property = await ctx.db.get(args.propertyId);
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    const units = await ctx.db
      .query("units")
      .withIndex("by_property", (q) => q.eq("propertyId", args.propertyId))
      .collect();
    
    // Get current tenant info for occupied units
    const unitsWithTenants = await Promise.all(
      units.map(async (unit) => {
        if (!unit.isOccupied) {
          return { ...unit, currentTenant: null, currentLease: null };
        }
        
        const activeLease = await ctx.db
          .query("leases")
          .withIndex("by_unit", (q) => q.eq("unitId", unit._id))
          .filter((q) => q.eq(q.field("status"), "active"))
          .first();
        
        if (!activeLease) {
          return { ...unit, currentTenant: null, currentLease: null };
        }
        
        const tenant = await ctx.db.get(activeLease.tenantId);
        
        return {
          ...unit,
          currentTenant: tenant,
          currentLease: activeLease,
        };
      })
    );
    
    return unitsWithTenants;
  },
});

export const update = mutation({
  args: {
    id: v.id("units"),
    unitNumber: v.string(),
    squareFootage: v.optional(v.number()),
    bedrooms: v.optional(v.number()),
    bathrooms: v.optional(v.number()),
    monthlyRent: v.optional(v.number()),
    annualRent: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const unit = await ctx.db.get(args.id);
    
    if (!unit) {
      throw new Error("Unit not found");
    }
    
    // Verify property ownership
    const property = await ctx.db.get(unit.propertyId);
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Access denied");
    }
    
    await ctx.db.patch(args.id, {
      unitNumber: args.unitNumber,
      squareFootage: args.squareFootage,
      bedrooms: args.bedrooms,
      bathrooms: args.bathrooms,
      monthlyRent: args.monthlyRent,
      annualRent: args.annualRent,
    });
  },
});
