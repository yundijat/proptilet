import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";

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
  args: { includeArchived: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    
    let properties = await ctx.db
      .query("properties")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .collect();
    
    if (!args.includeArchived) {
      properties = properties.filter(p => !p.isArchived);
    }
    
    // Get unit counts for each property
    const propertiesWithUnits = await Promise.all(
      properties.map(async (property) => {
        const units = await ctx.db
          .query("units")
          .withIndex("by_property", (q) => q.eq("propertyId", property._id))
          .collect();
        
        const occupiedUnits = units.filter(unit => unit.isOccupied).length;
        
        return {
          ...property,
          unitCount: units.length,
          occupiedUnits,
          vacantUnits: units.length - occupiedUnits,
        };
      })
    );
    
    return propertiesWithUnits;
  },
});

export const listPaginated = query({
  args: { paginationOpts: paginationOptsValidator, includeArchived: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const page = await ctx.db
      .query("properties")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .order("desc")
      .paginate(args.paginationOpts);

    if (args.includeArchived) return page;

    // filter client-side within page items for simplicity
    return {
      ...page,
      page: page.page.filter((p) => !p.isArchived),
    };
  },
});

export const get = query({
  args: { id: v.id("properties") },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const property = await ctx.db.get(args.id);
    
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    // Get units for this property
    const units = await ctx.db
      .query("units")
      .withIndex("by_property", (q) => q.eq("propertyId", args.id))
      .collect();
    
    // Get active leases for this property
    const leases = await ctx.db
      .query("leases")
      .withIndex("by_property", (q) => q.eq("propertyId", args.id))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();
    
    return {
      ...property,
      units,
      activeLeases: leases.length,
    };
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    type: v.union(v.literal("single"), v.literal("multi-unit")),
    description: v.optional(v.string()),
    totalUnits: v.number(),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Check subscription limits
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (!subscription) {
      throw new Error("No active subscription found");
    }

    // Check property limits based on plan
    const existingProperties = await ctx.db
      .query("properties")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.eq(q.field("isArchived"), false))
      .collect();

    const limits = {
      free: 2,
      pro: 10,
      enterprise: Infinity
    };

    const limit = limits[subscription.plan];
    if (existingProperties.length >= limit) {
      throw new Error(`Property limit reached for ${subscription.plan} plan. Upgrade to add more properties.`);
    }
    
    const propertyId = await ctx.db.insert("properties", {
      ...args,
      organizationId: organization._id,
      ownerId: userId,
      isArchived: false,
    });
    
    // Create default units
    for (let i = 1; i <= args.totalUnits; i++) {
      await ctx.db.insert("units", {
        propertyId,
        organizationId: organization._id,
        unitNumber: args.type === "single" ? "1" : i.toString(),
        monthlyRent: 0,
        isOccupied: false,
      });
    }
    
    return propertyId;
  },
});

export const update = mutation({
  args: {
    id: v.id("properties"),
    name: v.string(),
    address: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const property = await ctx.db.get(args.id);
    
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    await ctx.db.patch(args.id, {
      name: args.name,
      address: args.address,
      description: args.description,
    });
  },
});

export const archive = mutation({
  args: { id: v.id("properties") },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const property = await ctx.db.get(args.id);
    
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    await ctx.db.patch(args.id, { isArchived: true });
  },
});

export const unarchive = mutation({
  args: { id: v.id("properties") },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const property = await ctx.db.get(args.id);
    
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    await ctx.db.patch(args.id, { isArchived: false });
  },
});

export const deleteProperty = mutation({
  args: { id: v.id("properties") },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const property = await ctx.db.get(args.id);
    
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    // Check if property has active leases
    const activeLeases = await ctx.db
      .query("leases")
      .withIndex("by_property", (q) => q.eq("propertyId", args.id))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();
    
    if (activeLeases.length > 0) {
      throw new Error("Cannot delete property with active leases");
    }
    
    // Delete units first
    const units = await ctx.db
      .query("units")
      .withIndex("by_property", (q) => q.eq("propertyId", args.id))
      .collect();
    
    for (const unit of units) {
      await ctx.db.delete(unit._id);
    }
    
    await ctx.db.delete(args.id);
  },
});
