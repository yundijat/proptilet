import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface SubscriptionPageProps {
  organization: any;
}

export function SubscriptionPage({ organization }: SubscriptionPageProps) {
  const [selectedPlan, setSelectedPlan] = useState("pro");
  const [isProcessing, setIsProcessing] = useState(false);

  const initializePayment = useMutation(api.subscriptions.initializePayment);

  const plans = [
    {
      id: "free",
      name: "Free",
      price: 0,
      period: "forever",
      description: "Perfect for getting started",
      features: [
        "Up to 2 properties",
        "Up to 10 units",
        "Basic tenant management",
        "Simple rent tracking",
        "Email support"
      ],
      limitations: [
        "Limited reporting",
        "No automated reminders"
      ]
    },
    {
      id: "pro",
      name: "Pro",
      price: 15000,
      period: "month",
      description: "Ideal for growing businesses",
      features: [
        "Up to 20 properties",
        "Up to 200 units",
        "Advanced tenant management",
        "Automated rent collection",
        "Financial reporting",
        "Maintenance tracking",
        "Priority support"
      ],
      popular: true
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: 50000,
      period: "month",
      description: "For large organizations",
      features: [
        "Unlimited properties",
        "Unlimited units",
        "Multi-user accounts",
        "Advanced analytics",
        "API access",
        "Dedicated support",
        "Custom integrations"
      ]
    }
  ];

  const handleSubscribe = async (planId: string) => {
    if (planId === "free") {
      // Handle free plan activation
      try {
        setIsProcessing(true);
        await initializePayment({ 
          organizationId: organization._id,
          planId: "free",
          amount: 0
        });
        toast.success("Free plan activated!");
      } catch (error: any) {
        toast.error(error.message || "Failed to activate free plan");
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // Handle paid plans with Paystack
    try {
      setIsProcessing(true);
      const plan = plans.find(p => p.id === planId);
      if (!plan) throw new Error("Plan not found");

      const paymentData = await initializePayment({
        organizationId: organization._id,
        planId,
        amount: plan.price
      });

      // Initialize Paystack payment
      const handler = (window as any).PaystackPop.setup({
        key: 'pk_test_your_paystack_public_key', // Replace with your Paystack public key
        email: organization.ownerEmail,
        amount: plan.price * 100, // Paystack expects amount in kobo
        currency: 'NGN',
        ref: paymentData.reference,
        metadata: {
          organizationId: organization._id,
          planId: planId
        },
        callback: function(response: any) {
          toast.success("Payment successful! Your subscription is now active.");
          window.location.reload();
        },
        onClose: function() {
          setIsProcessing(false);
          toast.error("Payment cancelled");
        }
      });
      
      handler.openIframe();
    } catch (error: any) {
      toast.error(error.message || "Failed to initialize payment");
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Welcome to Proptilet, {organization.name}!
          </p>
          <p className="text-gray-600">
            Select a plan to start managing your properties effectively.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-lg shadow-lg p-8 ${
                plan.popular ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">
                    ₦{plan.price.toLocaleString()}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-gray-600 ml-2">/{plan.period}</span>
                  )}
                </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <div className="space-y-4 mb-8">
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-2 mt-1">✓</span>
                      <span className="text-gray-600 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.limitations && (
                  <ul className="space-y-2 pt-4 border-t border-gray-200">
                    {plan.limitations.map((limitation, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-gray-400 mr-2 mt-1">−</span>
                        <span className="text-gray-500 text-sm">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                onClick={() => { void handleSubscribe(plan.id) }}
                disabled={isProcessing}
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                  plan.popular
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-600 text-white hover:bg-gray-700'
                } disabled:opacity-50`}
              >
                {isProcessing ? "Processing..." : 
                 plan.price === 0 ? "Start Free" : "Subscribe Now"}
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Why Choose Proptilet?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">🇳🇬 Built for Nigeria</h3>
              <p className="text-gray-600 text-sm">
                Designed specifically for the Nigerian market with local payment methods, 
                currency support, and understanding of local regulations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">🔒 Secure & Reliable</h3>
              <p className="text-gray-600 text-sm">
                Bank-level security with 99.9% uptime guarantee. Your data is safe 
                and always accessible when you need it.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">📱 Mobile Friendly</h3>
              <p className="text-gray-600 text-sm">
                Manage your properties on the go with our mobile-optimized platform. 
                Works perfectly on any device.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">🎯 Expert Support</h3>
              <p className="text-gray-600 text-sm">
                Get help from our team of property management experts who understand 
                the Nigerian market and your business needs.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Paystack Script */}
      <script src="https://js.paystack.co/v1/inline.js"></script>
    </div>
  );
}
