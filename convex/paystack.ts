"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Paystack API integration for server-side operations
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_your_paystack_secret_key';
const PAYSTACK_BASE_URL = 'https://api.paystack.co';

interface PaystackResponse<T = any> {
  status: boolean;
  message: string;
  data: T;
}

interface PaystackPlan {
  id: number;
  name: string;
  amount: number;
  interval: string;
  plan_code: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

interface PaystackCustomer {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  customer_code: string;
  created_at: string;
  updated_at: string;
}

interface PaystackSubscription {
  id: number;
  customer: number;
  plan: number;
  status: string;
  subscription_code: string;
  email_token: string;
  authorization: {
    authorization_code: string;
    bin: string;
    last4: string;
    exp_month: string;
    exp_year: string;
    channel: string;
    card_type: string;
    bank: string;
    country_code: string;
    brand: string;
    reusable: boolean;
    signature: string;
    account_name?: string;
  };
  next_payment_date: string;
  created_at: string;
  updated_at: string;
}

// Create Paystack plan
export const createPaystackPlan = action({
  args: {
    name: v.string(),
    amount: v.number(), // in kobo
    interval: v.union(v.literal("monthly"), v.literal("yearly")),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      const response = await fetch(`${PAYSTACK_BASE_URL}/plan`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: args.name,
          amount: args.amount,
          interval: args.interval,
          description: args.description,
        }),
      });

      const result: PaystackResponse<PaystackPlan> = await response.json();

      if (!result.status) {
        throw new Error(result.message || 'Failed to create plan');
      }

      return result.data;
    } catch (error: any) {
      console.error('Error creating Paystack plan:', error);
      throw new Error(error.message || 'Failed to create plan');
    }
  },
});

// Create Paystack customer
export const createPaystackCustomer = action({
  args: {
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    phone: v.optional(v.string()),
    metadata: v.optional(v.record(v.string(), v.any())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      const response = await fetch(`${PAYSTACK_BASE_URL}/customer`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: args.email,
          first_name: args.firstName,
          last_name: args.lastName,
          phone: args.phone,
          metadata: args.metadata,
        }),
      });

      const result: PaystackResponse<PaystackCustomer> = await response.json();

      if (!result.status) {
        throw new Error(result.message || 'Failed to create customer');
      }

      return result.data;
    } catch (error: any) {
      console.error('Error creating Paystack customer:', error);
      throw new Error(error.message || 'Failed to create customer');
    }
  },
});

// Create Paystack subscription
export const createPaystackSubscription = action({
  args: {
    customer: v.string(), // customer email or code
    plan: v.string(), // plan code
    authorization: v.optional(v.string()), // authorization code
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      const response = await fetch(`${PAYSTACK_BASE_URL}/subscription`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: args.customer,
          plan: args.plan,
          authorization: args.authorization,
        }),
      });

      const result: PaystackResponse<PaystackSubscription> = await response.json();

      if (!result.status) {
        throw new Error(result.message || 'Failed to create subscription');
      }

      return result.data;
    } catch (error: any) {
      console.error('Error creating Paystack subscription:', error);
      throw new Error(error.message || 'Failed to create subscription');
    }
  },
});

// Verify Paystack transaction
export const verifyPaystackTransaction = action({
  args: {
    reference: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${args.reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      });

      const result: PaystackResponse = await response.json();

      if (!result.status) {
        throw new Error(result.message || 'Transaction verification failed');
      }

      return result.data;
    } catch (error: any) {
      console.error('Error verifying Paystack transaction:', error);
      throw new Error(error.message || 'Failed to verify transaction');
    }
  },
});

// Get Paystack subscription details
export const getPaystackSubscription = action({
  args: {
    subscriptionCode: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      const response = await fetch(`${PAYSTACK_BASE_URL}/subscription/${args.subscriptionCode}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      });

      const result: PaystackResponse<PaystackSubscription> = await response.json();

      if (!result.status) {
        throw new Error(result.message || 'Failed to get subscription');
      }

      return result.data;
    } catch (error: any) {
      console.error('Error getting Paystack subscription:', error);
      throw new Error(error.message || 'Failed to get subscription');
    }
  },
});

// Disable Paystack subscription
export const disablePaystackSubscription = action({
  args: {
    subscriptionCode: v.string(),
    token: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      const response = await fetch(`${PAYSTACK_BASE_URL}/subscription/disable`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: args.subscriptionCode,
          token: args.token,
        }),
      });

      const result: PaystackResponse = await response.json();

      if (!result.status) {
        throw new Error(result.message || 'Failed to disable subscription');
      }

      return result.data;
    } catch (error: any) {
      console.error('Error disabling Paystack subscription:', error);
      throw new Error(error.message || 'Failed to disable subscription');
    }
  },
});
