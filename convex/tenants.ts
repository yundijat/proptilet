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
  args: {},
  handler: async (ctx) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    const tenants = await ctx.db
      .query("tenants")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .collect();
    
    // Get current lease info for each tenant
    const tenantsWithLeases = await Promise.all(
      tenants.map(async (tenant) => {
        const activeLease = await ctx.db
          .query("leases")
          .withIndex("by_tenant", (q) => q.eq("tenantId", tenant._id))
          .filter((q) => q.eq(q.field("status"), "active"))
          .first();
        
        let propertyInfo = null;
        let unitInfo = null;
        
        if (activeLease) {
          const property = await ctx.db.get(activeLease.propertyId);
          const unit = await ctx.db.get(activeLease.unitId);
          propertyInfo = property;
          unitInfo = unit;
        }
        
        return {
          ...tenant,
          activeLease,
          property: propertyInfo,
          unit: unitInfo,
        };
      })
    );
    
    return tenantsWithLeases;
  },
});

export const get = query({
  args: { id: v.id("tenants") },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const tenant = await ctx.db.get(args.id);
    
    if (!tenant || tenant.organizationId !== organization._id) {
      throw new Error("Tenant not found or access denied");
    }
    
    // Get all leases for this tenant
    const leases = await ctx.db
      .query("leases")
      .withIndex("by_tenant", (q) => q.eq("tenantId", args.id))
      .collect();
    
    // Get property and unit info for each lease
    const leasesWithDetails = await Promise.all(
      leases.map(async (lease) => {
        const property = await ctx.db.get(lease.propertyId);
        const unit = await ctx.db.get(lease.unitId);
        return { ...lease, property, unit };
      })
    );
    
    return {
      ...tenant,
      leases: leasesWithDetails,
    };
  },
});

export const create = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    emergencyContact: v.optional(v.string()),
    emergencyPhone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Check if tenant with this email already exists in this organization
    const existingTenant = await ctx.db
      .query("tenants")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .filter((q) => q.eq(q.field("organizationId"), organization._id))
      .first();
    
    if (existingTenant) {
      throw new Error("Tenant with this email already exists in your organization");
    }
    
    return await ctx.db.insert("tenants", {
      ...args,
      organizationId: organization._id,
      ownerId: userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("tenants"),
    firstName: v.string(),
    lastName: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    emergencyContact: v.optional(v.string()),
    emergencyPhone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const tenant = await ctx.db.get(args.id);
    
    if (!tenant || tenant.organizationId !== organization._id) {
      throw new Error("Tenant not found or access denied");
    }
    
    await ctx.db.patch(args.id, {
      firstName: args.firstName,
      lastName: args.lastName,
      email: args.email,
      phone: args.phone,
      emergencyContact: args.emergencyContact,
      emergencyPhone: args.emergencyPhone,
    });
  },
});
