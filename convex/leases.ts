import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import { api } from "./_generated/api";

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
    
    const leases = await ctx.db
      .query("leases")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .collect();
    
    // Get related data for each lease
    const leasesWithDetails = await Promise.all(
      leases.map(async (lease) => {
        const tenant = await ctx.db.get(lease.tenantId);
        const property = await ctx.db.get(lease.propertyId);
        const unit = await ctx.db.get(lease.unitId);
        
        return {
          ...lease,
          tenant,
          property,
          unit,
        };
      })
    );
    
    return leasesWithDetails;
  },
});

export const create = mutation({
  args: {
    propertyId: v.id("properties"),
    unitId: v.id("units"),
    tenantId: v.id("tenants"),
    billingInterval: v.union(v.literal("monthly"), v.literal("annual")),
    durationMonths: v.number(),
    startDate: v.string(),
    endDate: v.string(),
    monthlyRent: v.number(),
    securityDeposit: v.optional(v.number()),
    agentFee: v.optional(v.number()),
    legalFee: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    // Verify all entities belong to the organization
    const property = await ctx.db.get(args.propertyId);
    const unit = await ctx.db.get(args.unitId);
    const tenant = await ctx.db.get(args.tenantId);
    
    if (!property || property.organizationId !== organization._id) {
      throw new Error("Property not found or access denied");
    }
    
    if (!unit || unit.organizationId !== organization._id) {
      throw new Error("Unit not found or access denied");
    }
    
    if (!tenant || tenant.organizationId !== organization._id) {
      throw new Error("Tenant not found or access denied");
    }
    
    // Check if unit is already occupied
    if (unit.isOccupied) {
      throw new Error("Unit is already occupied");
    }
    
    // Create lease
    const leaseId = await ctx.db.insert("leases", {
      ...args,
      organizationId: organization._id,
      ownerId: userId,
      status: "active",
    });
    
    // Mark unit as occupied
    await ctx.db.patch(args.unitId, { isOccupied: true });
    
    // Create initial rent payment records
    const startDate = new Date(args.startDate);
    const endDate = new Date(args.endDate);
    
    if (args.billingInterval === "monthly") {
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dueDate = new Date(currentDate);
        dueDate.setDate(1);
        await ctx.db.insert("payments", {
          leaseId,
          tenantId: args.tenantId,
          propertyId: args.propertyId,
          organizationId: organization._id,
          amount: args.monthlyRent,
          dueDate: dueDate.toISOString().split('T')[0],
          status: "pending",
          paymentType: "rent",
          ownerId: userId,
        });
        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    } else {
      // annual billing: charge 12 months at once, per year of duration
      const years = Math.ceil(args.durationMonths / 12);
      const yearlyAmount = args.monthlyRent * 12;
      for (let i = 0; i < years; i++) {
        const dueDate = new Date(startDate);
        dueDate.setMonth(dueDate.getMonth() + i * 12);
        await ctx.db.insert("payments", {
          leaseId,
          tenantId: args.tenantId,
          propertyId: args.propertyId,
          organizationId: organization._id,
          amount: yearlyAmount,
          dueDate: dueDate.toISOString().split('T')[0],
          status: "pending",
          paymentType: "rent",
          ownerId: userId,
        });
      }
    }
    
    // Optional security deposit
    if (args.securityDeposit && args.securityDeposit > 0) {
      await ctx.db.insert("payments", {
        leaseId,
        tenantId: args.tenantId,
        propertyId: args.propertyId,
        organizationId: organization._id,
        amount: args.securityDeposit,
        dueDate: args.startDate,
        status: "pending",
        paymentType: "deposit",
        ownerId: userId,
      });
    }

    // Optional fees
    if (args.agentFee && args.agentFee > 0) {
      await ctx.db.insert("payments", {
        leaseId,
        tenantId: args.tenantId,
        propertyId: args.propertyId,
        organizationId: organization._id,
        amount: args.agentFee,
        dueDate: args.startDate,
        status: "pending",
        paymentType: "fee",
        notes: "Agent fee",
        ownerId: userId,
      });
    }
    if (args.legalFee && args.legalFee > 0) {
      await ctx.db.insert("payments", {
        leaseId,
        tenantId: args.tenantId,
        propertyId: args.propertyId,
        organizationId: organization._id,
        amount: args.legalFee,
        dueDate: args.startDate,
        status: "pending",
        paymentType: "fee",
        notes: "Legal fee",
        ownerId: userId,
      });
    }
    
    return leaseId;
  },
});

export const terminate = mutation({
  args: { id: v.id("leases") },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    const lease = await ctx.db.get(args.id);
    
    if (!lease || lease.organizationId !== organization._id) {
      throw new Error("Lease not found or access denied");
    }
    
    // Update lease status
    await ctx.db.patch(args.id, { status: "terminated" });
    
    // Mark unit as vacant
    await ctx.db.patch(lease.unitId, { isOccupied: false });
    
    // Cancel future pending payments
    const futurePayments = await ctx.db
      .query("payments")
      .withIndex("by_lease", (q) => q.eq("leaseId", args.id))
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "pending"),
          q.gt(q.field("dueDate"), new Date().toISOString().split('T')[0])
        )
      )
      .collect();
    
    for (const payment of futurePayments) {
      await ctx.db.delete(payment._id);
    }
  },
});

export const getExpiringLeases = query({
  args: { daysAhead: v.number() },
  handler: async (ctx, args) => {
    const { userId, organization } = await getLoggedInUserWithOrg(ctx);
    
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + args.daysAhead);
    const futureDateStr = futureDate.toISOString().split('T')[0];
    
    const expiringLeases = await ctx.db
      .query("leases")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "active"),
          q.lte(q.field("endDate"), futureDateStr)
        )
      )
      .collect();
    
    // Get related data
    const leasesWithDetails = await Promise.all(
      expiringLeases.map(async (lease) => {
        const tenant = await ctx.db.get(lease.tenantId);
        const property = await ctx.db.get(lease.propertyId);
        const unit = await ctx.db.get(lease.unitId);
        
        return {
          ...lease,
          tenant,
          property,
          unit,
        };
      })
    );
    
    return leasesWithDetails;
  },
});

export const getRenewalReminders = query({
  args: { daysAhead: v.number() },
  handler: async (ctx, args) => {
    const { organization } = await getLoggedInUserWithOrg(ctx);
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + args.daysAhead);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const expiring = await ctx.db
      .query("leases")
      .withIndex("by_organization", (q) => q.eq("organizationId", organization._id))
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "active"),
          q.lte(q.field("endDate"), futureDateStr)
        )
      )
      .collect();

    const reminders = [] as Array<{ leaseId: string; tenantName: string; tenantEmail?: string; tenantPhone?: string; property: string; unit: string | null; endDate: string; hasReminderSent: boolean }>;
    for (const lease of expiring) {
      const tenant = await ctx.db.get(lease.tenantId);
      const property = await ctx.db.get(lease.propertyId);
      const unit = await ctx.db.get(lease.unitId);
      if (tenant && property) {
        reminders.push({
          leaseId: String(lease._id),
          tenantName: `${tenant.firstName} ${tenant.lastName}`,
          tenantEmail: tenant.email,
          tenantPhone: tenant.phone,
          property: property.name,
          unit: unit ? unit.unitNumber : null,
          endDate: lease.endDate,
          hasReminderSent: !!tenant.lastRenewalReminderSent,
        });
      }
    }

    return reminders.sort((a, b) => a.endDate.localeCompare(b.endDate));
  },
});

export const sendRenewalReminders = action({
  args: { monthsAhead: v.union(v.literal(1), v.literal(2), v.literal(3)), tenantId: v.optional(v.id("tenants")) },
  returns: v.object({ emailed: v.number(), smsSent: v.number(), total: v.number() }),
  handler: async (ctx, args) => {
    // Load org + subscription
    const userId = await getAuthUserId(ctx as any);
    if (!userId) throw new Error("Unauthenticated");
    const membership = await ctx.runQuery(api.organizations.getUserOrganization, {});
    if (!membership || !membership.subscription) throw new Error("No active subscription");
    const plan = membership.subscription.plan;

    if (plan === "free") {
      throw new Error("Renewal reminders are not available on the Free plan");
    }

    // Compute date window for 1|2|3 months ahead
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth() + args.monthsAhead, 1);
    const end = new Date(today.getFullYear(), today.getMonth() + args.monthsAhead + 1, 0);
    const startStr = start.toISOString().split('T')[0];
    const endStr = end.toISOString().split('T')[0];

    // Fetch expiring leases in the window
    const expiring = await ctx.runQuery(api.leases.list, {});
    const windowLeases = (expiring as any[])
      .filter(l => l.status === "active" && l.endDate >= startStr && l.endDate <= endStr);

    // Pro: only one reminder to a selected tenant per month, and only for leases expiring in 1 month
    if (plan === "pro") {
      if (!args.tenantId) {
        throw new Error("Pro plan can only send a reminder to one selected tenant per month");
      }
      // Force monthsAhead === 1
      if (args.monthsAhead !== 1) {
        throw new Error("Pro plan reminders are limited to leases expiring in 1 month");
      }
      // Verify tenant is in the 1-month window
      const targetLease = windowLeases.find(l => l.tenantId === args.tenantId);
      if (!targetLease) throw new Error("Selected tenant does not have a lease expiring in the selected window");
      const tenant = await (ctx as any).db.get(args.tenantId);
      const monthKey = `${today.getFullYear()}-${today.getMonth()+1}`;
      if (tenant?.lastRenewalReminderSent) {
        // If any reminder was sent before, do not send multiple notifications
        throw new Error("A reminder has already been sent to this tenant");
      }
      // Send reminder only to this tenant
      const tenantRecord = await (ctx as any).db.get(args.tenantId);
      if (tenantRecord?.email) {
        await ctx.runAction(api.emails.send, {
          to: tenantRecord.email,
          subject: `Lease renewal reminder`,
          text: `Hello ${tenantRecord.firstName} ${tenantRecord.lastName}, your lease ends on ${targetLease.endDate}.`,
        });
      }
      if (tenantRecord?.phone && process.env.SMS_API_URL && process.env.SMS_API_KEY) {
        await fetch(process.env.SMS_API_URL, {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${process.env.SMS_API_KEY}` },
          body: JSON.stringify({ to: tenantRecord.phone, message: `Reminder: your lease ends on ${targetLease.endDate}.` })
        });
      }
      // Mark sent
      await (ctx as any).db.patch(args.tenantId, { lastRenewalReminderSent: `${monthKey}-${new Date().toISOString()}` });
      return { emailed: tenantRecord?.email ? 1 : 0, smsSent: tenantRecord?.phone ? 1 : 0, total: 1 };
    }

    // Enterprise: send to all in window
    const reminders: Array<{ leaseId: string; tenantName: string; tenantEmail?: string; tenantPhone?: string; property: string; unit: string | null; endDate: string }>
      = await ctx.runQuery(api.leases.getRenewalReminders, { daysAhead: 31 * args.monthsAhead });

    const useResend = !!process.env.RESEND_API_KEY;
    const smsApiUrl = process.env.SMS_API_URL;
    const smsApiKey = process.env.SMS_API_KEY;

    let emailed: number = 0;
    let smsSent: number = 0;

    for (const r of reminders) {
      if (useResend && r.tenantEmail) {
        try {
          await ctx.runAction(api.emails.send, {
            to: r.tenantEmail,
            subject: `Lease renewal reminder – ${r.property}${r.unit ? ` (Unit ${r.unit})` : ""}`,
            text: `Hello ${r.tenantName}, your lease ends on ${r.endDate}. Please contact your property manager to renew.`,
          });
          emailed += 1;
        } catch (e) {
          console.error("Resend email failed", e);
        }
      }
      if (smsApiUrl && smsApiKey && r.tenantPhone) {
        try {
          await fetch(smsApiUrl, {
            method: "POST",
            headers: { "content-type": "application/json", authorization: `Bearer ${smsApiKey}` },
            body: JSON.stringify({
              to: r.tenantPhone,
              message: `Reminder: your lease for ${r.property}${r.unit ? ` (Unit ${r.unit})` : ""} ends on ${r.endDate}.`,
            }),
          });
          smsSent += 1;
        } catch (e) {
          console.error("SMS send failed", e);
        }
      }
    }

    return { emailed, smsSent, total: reminders.length };
  },
});
