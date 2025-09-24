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
    status: v.optional(v.union(v.literal("open"), v.literal("in-progress"), v.literal("completed"), v.literal("cancelled"))),
    propertyId: v.optional(v.id("properties")),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    let requests = await ctx.db
      .query("maintenanceRequests")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .collect();
    
    // Apply filters
    if (args.status) {
      requests = requests.filter(req => req.status === args.status);
    }
    
    if (args.propertyId) {
      requests = requests.filter(req => req.propertyId === args.propertyId);
    }
    
    if (args.priority) {
      requests = requests.filter(req => req.priority === args.priority);
    }
    
    // Get related data
    const requestsWithDetails = await Promise.all(
      requests.map(async (request) => {
        const property = await ctx.db.get(request.propertyId);
        const unit = request.unitId ? await ctx.db.get(request.unitId) : null;
        const tenant = request.tenantId ? await ctx.db.get(request.tenantId) : null;
        const assignedUser = request.assignedTo ? await ctx.db.get(request.assignedTo) : null;
        const createdByUser = await ctx.db.get(request.createdBy);
        
        return {
          ...request,
          property,
          unit,
          tenant,
          assignedUser: assignedUser ? { name: assignedUser.name, email: assignedUser.email } : null,
          createdByUser: createdByUser ? { name: createdByUser.name, email: createdByUser.email } : null,
        };
      })
    );
    
    return requestsWithDetails.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
});

export const create = mutation({
  args: {
    propertyId: v.id("properties"),
    unitId: v.optional(v.id("units")),
    tenantId: v.optional(v.id("tenants")),
    title: v.string(),
    description: v.string(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent")),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Verify property belongs to organization
    const property = await ctx.db.get(args.propertyId);
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    // Verify unit belongs to property (if provided)
    if (args.unitId) {
      const unit = await ctx.db.get(args.unitId);
      if (!unit || unit.propertyId !== args.propertyId) {
        throw new Error("Unit not found or doesn't belong to property");
      }
    }
    
    // Verify tenant belongs to organization (if provided)
    if (args.tenantId) {
      const tenant = await ctx.db.get(args.tenantId);
      if (!tenant || tenant.organizationId !== organization._id) {
        throw new Error("Tenant not found or access denied");
      }
    }
    
    const now = new Date().toISOString();
    
    return await ctx.db.insert("maintenanceRequests", {
      ...args,
      organizationId: organization._id,
      status: "open",
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("maintenanceRequests"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    status: v.optional(v.union(v.literal("open"), v.literal("in-progress"), v.literal("completed"), v.literal("cancelled"))),
    assignedTo: v.optional(v.id("users")),
    cost: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    const request = await ctx.db.get(args.id);
    if (!request || request.organizationId !== organization._id) {
      throw new Error("Maintenance request not found or access denied");
    }
    
    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };
    
    // Only include provided fields
    if (args.title !== undefined) updateData.title = args.title;
    if (args.description !== undefined) updateData.description = args.description;
    if (args.priority !== undefined) updateData.priority = args.priority;
    if (args.status !== undefined) {
      updateData.status = args.status;
      if (args.status === "completed") {
        updateData.completedDate = new Date().toISOString();
      }
    }
    if (args.assignedTo !== undefined) updateData.assignedTo = args.assignedTo;
    if (args.cost !== undefined) updateData.cost = args.cost;
    if (args.notes !== undefined) updateData.notes = args.notes;
    
    await ctx.db.patch(args.id, updateData);
    return { success: true };
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    const allRequests = await ctx.db
      .query("maintenanceRequests")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .collect();
    
    const openRequests = allRequests.filter(req => req.status === "open").length;
    const inProgressRequests = allRequests.filter(req => req.status === "in-progress").length;
    const completedRequests = allRequests.filter(req => req.status === "completed").length;
    const urgentRequests = allRequests.filter(req => req.priority === "urgent" && req.status !== "completed").length;
    
    // Calculate average completion time for completed requests
    const completedWithDates = allRequests.filter(req => 
      req.status === "completed" && req.completedDate && req.createdAt
    );
    
    let avgCompletionDays = 0;
    if (completedWithDates.length > 0) {
      const totalDays = completedWithDates.reduce((sum, req) => {
        const created = new Date(req.createdAt);
        const completed = new Date(req.completedDate!);
        const days = Math.ceil((completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
        return sum + days;
      }, 0);
      avgCompletionDays = Math.round(totalDays / completedWithDates.length);
    }
    
    // Calculate total maintenance costs this month
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthRequests = allRequests.filter(req => {
      if (!req.completedDate || !req.cost) return false;
      const completedDate = new Date(req.completedDate);
      return completedDate >= thisMonthStart;
    });
    
    const thisMonthCosts = thisMonthRequests.reduce((sum, req) => sum + (req.cost || 0), 0);
    
    return {
      totalRequests: allRequests.length,
      openRequests,
      inProgressRequests,
      completedRequests,
      urgentRequests,
      avgCompletionDays,
      thisMonthCosts,
    };
  },
});

export const getRecentRequests = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const limit = args.limit || 5;
    
    const requests = await ctx.db
      .query("maintenanceRequests")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .order("desc")
      .take(limit);
    
    // Get related data
    const requestsWithDetails = await Promise.all(
      requests.map(async (request) => {
        const property = await ctx.db.get(request.propertyId);
        const unit = request.unitId ? await ctx.db.get(request.unitId) : null;
        
        return {
          ...request,
          property,
          unit,
        };
      })
    );
    
    return requestsWithDetails;
  },
});
