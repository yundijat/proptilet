import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  organizations: defineTable({
    name: v.string(),
    type: v.string(),
    address: v.optional(v.string()),
    phone: v.optional(v.string()),
    website: v.optional(v.string()),
    ownerId: v.id("users"),
    ownerEmail: v.string(),
    createdAt: v.string(),
    isActive: v.boolean(),
  })
    .index("by_owner", ["ownerId"]),

  organizationMembers: defineTable({
    organizationId: v.id("organizations"),
    userId: v.id("users"),
    role: v.union(
      v.literal("owner"),
      v.literal("admin"),
      v.literal("staff"),
      v.literal("manager")
    ),
    permissions: v.array(v.string()),
    invitedBy: v.id("users"),
    joinedAt: v.string(),
    status: v.union(v.literal("active"), v.literal("inactive"), v.literal("pending")),
  })
    .index("by_organization", ["organizationId"])
    .index("by_user", ["userId"])
    .index("by_organization_role", ["organizationId", "role"]),

  subscriptions: defineTable({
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
  })
    .index("by_organization", ["organizationId"])
    .index("by_paystack_code", ["paystackSubscriptionCode"]),

  paymentIntents: defineTable({
    reference: v.string(),
    organizationId: v.id("organizations"),
    planId: v.string(),
    amount: v.number(),
    currency: v.string(),
    status: v.union(v.literal("pending"), v.literal("completed"), v.literal("failed")),
    createdAt: v.string(),
    updatedAt: v.optional(v.string()),
  })
    .index("by_reference", ["reference"])
    .index("by_organization", ["organizationId"]),

  contactSubmissions: defineTable({
    name: v.string(),
    email: v.string(),
    company: v.optional(v.string()),
    phone: v.optional(v.string()),
    subject: v.string(),
    message: v.string(),
    status: v.union(v.literal("new"), v.literal("responded"), v.literal("closed")),
    createdAt: v.string(),
  }),

  properties: defineTable({
    name: v.string(),
    address: v.string(),
    type: v.union(v.literal("single"), v.literal("multi-unit")),
    description: v.optional(v.string()),
    totalUnits: v.number(),
    organizationId: v.optional(v.id("organizations")),
    ownerId: v.id("users"),
    isArchived: v.boolean(),
    photos: v.optional(v.array(v.id("_storage"))),
  })
    .index("by_organization", ["organizationId"])
    .index("by_owner", ["ownerId"])
    .index("by_owner_active", ["ownerId", "isArchived"]),

  units: defineTable({
    propertyId: v.id("properties"),
    organizationId: v.optional(v.id("organizations")),
    unitNumber: v.string(),
    squareFootage: v.optional(v.number()),
    bedrooms: v.optional(v.number()),
    bathrooms: v.optional(v.number()),
    monthlyRent: v.optional(v.number()),
    annualRent: v.optional(v.number()),
    isOccupied: v.boolean(),
  })
    .index("by_property", ["propertyId"])
    .index("by_organization", ["organizationId"]),

  tenants: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    emergencyContact: v.optional(v.string()),
    emergencyPhone: v.optional(v.string()),
    idProof: v.optional(v.id("_storage")),
    organizationId: v.optional(v.id("organizations")),
    ownerId: v.id("users"),
    lastRenewalReminderSent: v.optional(v.string()),
  })
    .index("by_organization", ["organizationId"])
    .index("by_owner", ["ownerId"])
    .index("by_email", ["email"]),

  leases: defineTable({
    propertyId: v.id("properties"),
    unitId: v.id("units"),
    tenantId: v.id("tenants"),
    organizationId: v.optional(v.id("organizations")),
    billingInterval: v.union(v.literal("monthly"), v.literal("annual")),
    durationMonths: v.number(),
    startDate: v.string(),
    endDate: v.string(),
    monthlyRent: v.number(),
    securityDeposit: v.optional(v.number()),
    agentFee: v.optional(v.number()),
    legalFee: v.optional(v.number()),
    status: v.union(v.literal("active"), v.literal("expired"), v.literal("terminated")),
    leaseDocument: v.optional(v.id("_storage")),
    ownerId: v.id("users"),
  })
    .index("by_organization", ["organizationId"])
    .index("by_owner", ["ownerId"])
    .index("by_property", ["propertyId"])
    .index("by_tenant", ["tenantId"])
    .index("by_unit", ["unitId"])
    .index("by_status", ["status"]),

  payments: defineTable({
    leaseId: v.id("leases"),
    tenantId: v.id("tenants"),
    propertyId: v.id("properties"),
    organizationId: v.optional(v.id("organizations")),
    amount: v.number(),
    dueDate: v.string(),
    paidDate: v.optional(v.string()),
    status: v.union(v.literal("pending"), v.literal("paid"), v.literal("overdue")),
    paymentType: v.union(v.literal("rent"), v.literal("deposit"), v.literal("fee")),
    notes: v.optional(v.string()),
    ownerId: v.id("users"),
  })
    .index("by_organization", ["organizationId"])
    .index("by_owner", ["ownerId"])
    .index("by_lease", ["leaseId"])
    .index("by_tenant", ["tenantId"])
    .index("by_status", ["status"])
    .index("by_due_date", ["dueDate"]),

  maintenanceRequests: defineTable({
    propertyId: v.id("properties"),
    unitId: v.optional(v.id("units")),
    tenantId: v.optional(v.id("tenants")),
    organizationId: v.optional(v.id("organizations")),
    title: v.string(),
    description: v.string(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent")),
    status: v.union(v.literal("open"), v.literal("in-progress"), v.literal("completed"), v.literal("cancelled")),
    assignedTo: v.optional(v.id("users")),
    cost: v.optional(v.number()),
    completedDate: v.optional(v.string()),
    notes: v.optional(v.string()),
    photos: v.optional(v.array(v.id("_storage"))),
    createdBy: v.id("users"),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_property", ["propertyId"])
    .index("by_status", ["status"])
    .index("by_priority", ["priority"])
    .index("by_assigned", ["assignedTo"])
    .index("by_created_by", ["createdBy"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
