// Paystack configuration and utilities
export const PAYSTACK_CONFIG = {
  publicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_your_paystack_public_key',
  secretKey: import.meta.env.VITE_PAYSTACK_SECRET_KEY || 'sk_test_your_paystack_secret_key',
  baseUrl: 'https://api.paystack.co',
  currency: 'NGN',
  channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer']
};

export interface PaystackPlan {
  id: string;
  name: string;
  amount: number; // in kobo
  interval: 'monthly' | 'yearly';
  plan_code: string;
  description?: string;
}

export interface PaystackCustomer {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  metadata?: Record<string, any>;
}

export interface PaystackSubscription {
  customer: string;
  plan: string;
  authorization?: string;
  start_date?: string;
}

// Paystack API endpoints
export const PAYSTACK_ENDPOINTS = {
  plans: '/plan',
  customers: '/customer',
  subscriptions: '/subscription',
  transactions: '/transaction',
  verify: '/transaction/verify',
  initialize: '/transaction/initialize'
};

// Plan definitions matching your pricing
export const SUBSCRIPTION_PLANS: PaystackPlan[] = [
  {
    id: 'free',
    name: 'Free Plan',
    amount: 0,
    interval: 'yearly',
    plan_code: 'free_plan',
    description: 'Perfect for getting started'
  },
  {
    id: 'pro',
    name: 'Pro Plan',
    amount: 1499900, // ₦15,000 in kobo
    interval: 'monthly',
    plan_code: 'pro_monthly',
    description: 'Ideal for growing businesses'
  },
  {
    id: 'enterprise',
    name: 'Enterprise Plan',
    amount: 4999900, // ₦50,000 in kobo
    interval: 'monthly',
    plan_code: 'enterprise_monthly',
    description: 'For large organizations'
  }
];

// Utility functions
export const formatAmount = (amount: number): number => {
  // Convert naira to kobo
  return amount * 100;
};

export const formatAmountFromKobo = (kobo: number): number => {
  // Convert kobo to naira
  return kobo / 100;
};

export const generateReference = (prefix: string = 'ph'): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
