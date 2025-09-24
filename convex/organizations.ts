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

export const create = mutation({
  args: {
    name: v.string(),
    type: v.string(),
    address: v.optional(v.string()),
    phone: v.optional(v.string()),
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    const user = await ctx.db.get(userId);
    
    if (!user) {
      throw new Error("User not found");
    }

    // Check if user already has an organization
    const existingOrg = await ctx.db
      .query("organizations")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (existingOrg) {
      throw new Error("User already has an organization");
    }

    const organizationId = await ctx.db.insert("organizations", {
      ...args,
      ownerId: userId,
      ownerEmail: user.email || "",
      createdAt: new Date().toISOString(),
      isActive: true,
    });

    // Add owner as organization member
    await ctx.db.insert("organizationMembers", {
      organizationId,
      userId,
      role: "owner",
      permissions: ["all"],
      invitedBy: userId,
      joinedAt: new Date().toISOString(),
      status: "active",
    });

    return organizationId;
  },
});

export const getUserOrganization = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getLoggedInUser(ctx);
    
    // First check if user is a member of any organization
    const membership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (!membership) {
      return null;
    }

    const organization = await ctx.db.get(membership.organizationId);
    if (!organization) {
      return null;
    }

    // Get subscription
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    return {
      ...organization,
      subscription,
      userRole: membership.role,
      permissions: membership.permissions,
    };
  },
});

export const getMembers = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify user has access to this organization
    const userMembership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.and(
        q.eq(q.field("organizationId"), args.organizationId),
        q.eq(q.field("status"), "active")
      ))
      .first();

    if (!userMembership) {
      throw new Error("Access denied");
    }

    const members = await ctx.db
      .query("organizationMembers")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    // Get user details for each member
    const membersWithDetails = await Promise.all(
      members.map(async (member) => {
        const user = await ctx.db.get(member.userId);
        return {
          ...member,
          user: user ? {
            name: user.name,
            email: user.email,
          } : null,
        };
      })
    );

    return membersWithDetails;
  },
});

export const inviteManager = mutation({
  args: {
    organizationId: v.id("organizations"),
    email: v.string(),
    permissions: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify user is owner or admin of the organization
    const organization = await ctx.db.get(args.organizationId);
    if (!organization) {
      throw new Error("Access denied");
    }
    const requesterMembership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("organizationId"), args.organizationId))
      .first();
    const canManage = requesterMembership && (requesterMembership.role === "owner" || requesterMembership.role === "admin");
    if (!canManage) {
      throw new Error("Access denied");
    }

    // Check subscription limits
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (!subscription) {
      throw new Error("No active subscription found");
    }

    // Check manager limits based on plan (applies to admin/staff/viewer invites similarly if needed)
    const existingManagers = await ctx.db
      .query("organizationMembers")
      .withIndex("by_organization_role", (q) => 
        q.eq("organizationId", args.organizationId).eq("role", "manager")
      )
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();

    const limits = {
      free: 0,
      pro: 2,
      enterprise: 10
    };

    const limit = limits[subscription.plan];
    if (existingManagers.length >= limit) {
      throw new Error(`Manager limit reached for ${subscription.plan} plan. Upgrade to add more managers.`);
    }

    // Find user by email
    const targetUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (!targetUser) {
      throw new Error("User with this email not found. They need to sign up first.");
    }

    // Check if user is already a member
    const existingMembership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", targetUser._id))
      .filter((q) => q.eq(q.field("organizationId"), args.organizationId))
      .first();

    if (existingMembership) {
      throw new Error("User is already a member of this organization");
    }

    // Add as manager (or other role based on permissions array; default to manager if unspecified)
    await ctx.db.insert("organizationMembers", {
      organizationId: args.organizationId,
      userId: targetUser._id,
      role: "manager",
      permissions: args.permissions,
      invitedBy: userId,
      joinedAt: new Date().toISOString(),
      status: "active",
    });

    return { success: true };
  },
});

export const removeManager = mutation({
  args: {
    organizationId: v.id("organizations"),
    memberId: v.id("organizationMembers"),
  },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify user is owner of the organization
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Access denied");
    }

    const member = await ctx.db.get(args.memberId);
    if (!member || member.organizationId !== args.organizationId) {
      throw new Error("Member not found");
    }

    if (member.role === "owner") {
      throw new Error("Cannot remove organization owner");
    }

    await ctx.db.patch(args.memberId, { status: "inactive" });
    return { success: true };
  },
});

export const updateMemberPermissions = mutation({
  args: {
    organizationId: v.id("organizations"),
    memberId: v.id("organizationMembers"),
    permissions: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getLoggedInUser(ctx);
    
    // Verify user is owner of the organization
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.ownerId !== userId) {
      throw new Error("Access denied");
    }

    const member = await ctx.db.get(args.memberId);
    if (!member || member.organizationId !== args.organizationId) {
      throw new Error("Member not found");
    }

    if (member.role === "owner") {
      throw new Error("Cannot modify owner permissions");
    }

    await ctx.db.patch(args.memberId, { permissions: args.permissions });
    return { success: true };
  },
});

// Get organization by ID (for webhook handling)
export const get = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.organizationId);
  },
});

// Get organization by owner email (for webhook handling)
export const getByOwnerEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("organizations")
      .filter((q) => q.eq(q.field("ownerEmail"), args.email))
      .first();
  },
});
