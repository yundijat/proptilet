import { auth } from "./auth";
import router from "./router";
import { httpAction } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

const http = router;

auth.addHttpRoutes(http);

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }),
});

http.route({
  path: "/export/payments.csv",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const url = new URL(req.url);
    const statusParam = url.searchParams.get("status");
    const status =
      statusParam === "pending" || statusParam === "paid" || statusParam === "overdue"
        ? statusParam
        : undefined;
    const propertyIdParam = url.searchParams.get("propertyId");
    const propertyId = propertyIdParam ? (propertyIdParam as Id<"properties">) : undefined;

    const payments = await ctx.runQuery(api.payments.list, { status: status as any, propertyId });

    const rows: string[] = [];
    rows.push(["paymentId","tenant","property","dueDate","paidDate","amount","status","type"].join(","));
    for (const p of payments) {
      const tenantName = p.tenant ? `${p.tenant.firstName} ${p.tenant.lastName}` : "";
      const propertyName = p.property ? p.property.name : "";
      const cols = [
        String(p._id),
        tenantName,
        propertyName,
        p.dueDate || "",
        p.paidDate || "",
        String(p.amount),
        p.status,
        p.paymentType,
      ];
      rows.push(cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","));
    }

    return new Response(rows.join("\n"), {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=payments.csv",
      },
    });
  }),
});

http.route({
  path: "/export/revenue.csv",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const url = new URL(req.url);
    const yearParam = url.searchParams.get("year");
    const propertyId = url.searchParams.get("propertyId");
    const year = yearParam ? Number(yearParam) : new Date().getFullYear();
    const summary = await ctx.runQuery(api.payments.getRevenueSummary, {
      year,
      propertyId: propertyId ? (propertyId as Id<"properties">) : undefined,
    });
    const monthlyTotals = summary.monthlyTotals;

    const header = ["month","total"].join(",");
    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const lines = [header, ...monthlyTotals.map((t, i) => `${monthNames[i]},${t}`)];

    return new Response(lines.join("\n"), {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename=revenue_${year}.csv`,
      },
    });
  }),
});

// Paystack webhook endpoint
http.route({
  path: "/webhooks/paystack",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      const body = await req.text();
      const signature = req.headers.get("x-paystack-signature");
      
      if (!signature) {
        return new Response("Missing signature", { status: 400 });
      }

      // Verify webhook signature (implement proper verification)
      const expectedSignature = process.env.PAYSTACK_WEBHOOK_SECRET;
      if (!expectedSignature) {
        console.warn("PAYSTACK_WEBHOOK_SECRET not set, skipping signature verification");
      }

      const event = JSON.parse(body);
      console.log("Paystack webhook received:", event.event, event.data);

      // Handle different webhook events
      switch (event.event) {
        case "subscription.create":
          await handleSubscriptionCreate(ctx, event.data);
          break;
        case "subscription.disable":
          await handleSubscriptionDisable(ctx, event.data);
          break;
        case "invoice.payment_failed":
          await handlePaymentFailed(ctx, event.data);
          break;
        case "invoice.payment_successful":
          await handlePaymentSuccess(ctx, event.data);
          break;
        default:
          console.log("Unhandled webhook event:", event.event);
      }

      return new Response("OK", { status: 200 });
    } catch (error: any) {
      console.error("Webhook error:", error);
      return new Response("Webhook error", { status: 500 });
    }
  }),
});

// Webhook event handlers
async function handleSubscriptionCreate(ctx: any, data: any) {
  try {
    console.log("Subscription created:", data);
    
    // Extract subscription details
    const subscription = data;
    const customerEmail = subscription.customer?.email;
    const planCode = subscription.plan?.plan_code;
    const subscriptionCode = subscription.subscription_code;
    const nextPaymentDate = subscription.next_payment_date;
    
    if (!customerEmail || !planCode) {
      console.error("Missing required subscription data:", { customerEmail, planCode });
      return;
    }

    // Find organization by customer email
    const organization = await ctx.runQuery(api.organizations.getByOwnerEmail, { 
      email: customerEmail 
    });
    
    if (!organization) {
      console.error("Organization not found for email:", customerEmail);
      return;
    }

    // Map Paystack plan codes to our plan types
    const planMapping: Record<string, "free" | "pro" | "enterprise"> = {
      'pro_monthly': 'pro',
      'enterprise_monthly': 'enterprise',
      'free_plan': 'free'
    };
    
    const planType = planMapping[planCode] || 'free';
    const amount = subscription.plan?.amount || 0;

    // Create or update subscription in our database
    const existingSubscription = await ctx.runQuery(api.subscriptions.getByOrganization, {
      organizationId: organization._id
    });

    const subscriptionData = {
      organizationId: organization._id,
      plan: planType,
      status: "active" as const,
      amount: amount,
      currency: "NGN",
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: nextPaymentDate ? new Date(nextPaymentDate).toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      paystackSubscriptionCode: subscriptionCode,
      paystackCustomerCode: subscription.customer?.customer_code,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (existingSubscription) {
      await ctx.runMutation(api.subscriptions.update, {
        subscriptionId: existingSubscription._id,
        ...subscriptionData
      });
    } else {
      await ctx.runMutation(api.subscriptions.create, subscriptionData);
    }

    console.log("Subscription created/updated successfully for organization:", organization._id);
  } catch (error: any) {
    console.error("Error handling subscription create:", error);
  }
}

async function handleSubscriptionDisable(ctx: any, data: any) {
  try {
    console.log("Subscription disabled:", data);
    
    const subscription = data;
    const subscriptionCode = subscription.subscription_code;
    
    if (!subscriptionCode) {
      console.error("Missing subscription code in disable event");
      return;
    }

    // Find subscription by Paystack code
    const localSubscription = await ctx.runQuery(api.subscriptions.getByPaystackCode, {
      paystackCode: subscriptionCode
    });

    if (!localSubscription) {
      console.error("Local subscription not found for Paystack code:", subscriptionCode);
      return;
    }

    // Update subscription status to cancelled
    await ctx.runMutation(api.subscriptions.cancel, {
      subscriptionId: localSubscription._id
    });

    console.log("Subscription cancelled successfully:", localSubscription._id);
  } catch (error: any) {
    console.error("Error handling subscription disable:", error);
  }
}

async function handlePaymentFailed(ctx: any, data: any) {
  try {
    console.log("Payment failed:", data);
    
    const invoice = data;
    const subscriptionCode = invoice.subscription?.subscription_code;
    
    if (!subscriptionCode) {
      console.error("Missing subscription code in payment failed event");
      return;
    }

    // Find subscription by Paystack code
    const localSubscription = await ctx.runQuery(api.subscriptions.getByPaystackCode, {
      paystackCode: subscriptionCode
    });

    if (!localSubscription) {
      console.error("Local subscription not found for Paystack code:", subscriptionCode);
      return;
    }

    // Update subscription status to indicate payment issue
    await ctx.runMutation(api.subscriptions.updateStatus, {
      subscriptionId: localSubscription._id,
      status: "payment_failed"
    });

    // Send notification to organization owner
    const organization = await ctx.runQuery(api.organizations.get, {
      organizationId: localSubscription.organizationId
    });

    if (organization) {
      await ctx.runAction(api.emails.send, {
        to: organization.ownerEmail,
        subject: "Payment Failed - Proptilet Subscription",
        html: `
          <h2>Payment Failed</h2>
          <p>Your subscription payment has failed. Please update your payment method to continue using Proptilet.</p>
          <p>Subscription: ${localSubscription.plan} plan</p>
          <p>Amount: ₦${(localSubscription.amount / 100).toLocaleString()}</p>
          <p>Please visit your account settings to update your payment information.</p>
        `
      });
    }

    console.log("Payment failure handled for subscription:", localSubscription._id);
  } catch (error: any) {
    console.error("Error handling payment failed:", error);
  }
}

async function handlePaymentSuccess(ctx: any, data: any) {
  try {
    console.log("Payment successful:", data);
    
    const invoice = data;
    const subscriptionCode = invoice.subscription?.subscription_code;
    const nextPaymentDate = invoice.subscription?.next_payment_date;
    
    if (!subscriptionCode) {
      console.error("Missing subscription code in payment success event");
      return;
    }

    // Find subscription by Paystack code
    const localSubscription = await ctx.runQuery(api.subscriptions.getByPaystackCode, {
      paystackCode: subscriptionCode
    });

    if (!localSubscription) {
      console.error("Local subscription not found for Paystack code:", subscriptionCode);
      return;
    }

    // Update subscription with new period
    const updateData: any = {
      subscriptionId: localSubscription._id,
      status: "active",
      currentPeriodStart: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (nextPaymentDate) {
      updateData.currentPeriodEnd = new Date(nextPaymentDate).toISOString();
    }

    await ctx.runMutation(api.subscriptions.update, updateData);

    // Send confirmation email
    const organization = await ctx.runQuery(api.organizations.get, {
      organizationId: localSubscription.organizationId
    });

    if (organization) {
      await ctx.runAction(api.emails.send, {
        to: organization.ownerEmail,
        subject: "Payment Successful - Proptilet",
        html: `
          <h2>Payment Successful</h2>
          <p>Thank you! Your subscription payment has been processed successfully.</p>
          <p>Subscription: ${localSubscription.plan} plan</p>
          <p>Amount: ₦${(localSubscription.amount / 100).toLocaleString()}</p>
          <p>Next billing date: ${nextPaymentDate ? new Date(nextPaymentDate).toLocaleDateString() : 'N/A'}</p>
        `
      });
    }

    console.log("Payment success handled for subscription:", localSubscription._id);
  } catch (error: any) {
    console.error("Error handling payment success:", error);
  }
}

export default http;
