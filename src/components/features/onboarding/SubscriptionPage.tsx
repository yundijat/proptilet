import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, CheckCircle, Zap, Crown, Building2, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SubscriptionPageProps {
  organization: any;
}

export function SubscriptionPage({ organization }: SubscriptionPageProps) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annually">("monthly");
  const [isProcessing, setIsProcessing] = useState(false);
  const formatNaira = (amount: number) => `₦${amount.toLocaleString()}`;

  const initializePayment = useMutation(api.subscriptions.initializePayment);

  const plans = [
    {
      name: "Free",
      monthlyPrice: 0,
      annualPrice: 0,
      description: "Perfect for getting started with basic property management",
      features: [
        "Up to 2 properties",
        "Up to 5 units each",
        "up to 10 tenant records",
        "Basic tenant management",
        "Simple rent tracking",
      ],
      cta: "Start Free",
      popular: false,
      color: "gray"
    },
    {
      name: "Pro",
      monthlyPrice: 15000,
      annualPrice: 144000, // ~20% off
      description: "Ideal for growing property managers and small businesses",
      features: [
        "Everything in free plan",
        "Up to 10 properties",
        "Up to 50 units each",
        "up to 1000 tenant records",
        "Advanced tenant management",
        "Financial reporting",
        "Maintenance tracking",
        "Email & SMS notifications",
        "Priority support",
        "Email support"

      ],
      cta: "Start Pro Trial",
      popular: true,
      color: "blue"
    },
    {
      name: "Enterprise",
      monthlyPrice: 50000,
      annualPrice: 480000, // ~20% off
      description: "For large property management companies and enterprises",
      features: [
        "Everything in pro plan",
        "Unlimited properties",
        "Unlimited units",
        "Unlimited tenant records",
        "Advanced analytics",
        "Custom reporting",
        "Dedicated account manager",
        "Advanced security",
        "Training & onboarding",
        "24/7 phone support"
      ],
      cta: "Contact Sales",
      popular: false,
      color: "purple"
    }
  ];

  const handleSubscribe = async (planId: string) => {
    if (planId === "Free") {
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

    // // Handle paid plans with Paystack
    // try {
    //   setIsProcessing(true);
    //   const plan = plans.find(p => p.name === planId);
    //   if (!plan) throw new Error("Plan not found");

    //   const paymentData = await initializePayment({
    //     organizationId: organization._id,
    //     planId,
    //     amount: plan.monthlyPrice
    //   });

    //   // Initialize Paystack payment
    //   const handler = (window as any).PaystackPop.setup({
    //     key: 'pk_test_your_paystack_public_key', // Replace with your Paystack public key
    //     email: organization.ownerEmail,
    //     amount: plan.monthlyPrice * 100, // Paystack expects amount in kobo
    //     currency: 'NGN',
    //     ref: paymentData.reference,
    //     metadata: {
    //       organizationId: organization._id,
    //       planId: planId
    //     },
    //     callback: function(response: any) {
    //       toast.success("Payment successful! Your subscription is now active.");
    //       window.location.reload();
    //     },
    //     onClose: function() {
    //       setIsProcessing(false);
    //       toast.error("Payment cancelled");
    //     }
    //   });
      
    //   handler.openIframe();
    // } catch (error: any) {
    //   toast.error(error.message || "Failed to initialize payment");
    //   setIsProcessing(false);
    // }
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

        <div className="mt-6 flex justify-center">
          <Tabs value={billingPeriod} onValueChange={(v) => { void setBillingPeriod(v as "monthly" | "annually") } }>
            <TabsList>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="annually">Annually <span className="ml-2 text-primary text-xs">Save 20%</span></TabsTrigger>
            </TabsList>
          </Tabs>
        </div>  

              {/* Pricing Cards */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan, index) => {
            const getPlanIcon = (planName: string) => {
              switch (planName) {
                case "Free": return Zap;
                case "Pro": return Crown ;
                case "Enterprise": return Building2;
                default: return Zap;
              }
            };
            const PlanIcon = getPlanIcon(plan.name);
            
            return (
              <Card
                key={index}
                className={`relative group hover:shadow-xl transition-all duration-300 ${
                  plan.popular ? 'ring-2 ring-primary ring-opacity-50 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge className="bg-primary text-primary-foreground px-4 py-1">
                      <Star className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className={`w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    plan.popular ? 'bg-primary/10' : 'bg-muted'
                  }`}>
                    <PlanIcon className={`h-6 w-6 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-foreground">
                      {billingPeriod === 'monthly' ? formatNaira(plan.monthlyPrice) : formatNaira(plan.annualPrice)}
                    </span>
                    <span className="text-muted-foreground ml-2">/{billingPeriod === 'monthly' ? 'per month' : 'per year'}</span>
                  </div>
                  <CardDescription className="text-base">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-4 flex items-center">
                      What's included:
                    </h4>
                    <ul className="space-y-3">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start">
                          <CheckCircle className="h-4 w-4 text-primary mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    onClick={(e) => { 
                      e.preventDefault();
                      void handleSubscribe(plan.name) 
                    }}
                    disabled={isProcessing || plan.name === "Pro" || plan.name === "Enterprise"}
                    className={`w-full ${
                      plan.popular 
                        ? 'bg-primary hover:bg-primary/90' 
                        : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                    }`}
                    size="lg"
                  >
                    {plan.cta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}   
        </div>
        </div>
      </section>
      </div>

      {/* Paystack Script */}
      <script src="https://js.paystack.co/v1/inline.js"></script>
    </div>
  );
}
