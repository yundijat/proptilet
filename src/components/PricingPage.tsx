import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { 
  CheckCircle, 
  Star,
  ArrowRight,
  Zap,
  Crown,
  Building2
} from "lucide-react";

interface PricingPageProps {
  setCurrentPage: (page: string) => void;
}

export function PricingPage({ setCurrentPage }: PricingPageProps) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annually">("monthly");

  const formatNaira = (amount: number) => `₦${amount.toLocaleString()}`;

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

  const getColorClasses = (color: string, type: string) => {
    const colors = {
      gray: {
        bg: "bg-gray-50",
        border: "border-gray-200",
        text: "text-gray-600",
        button: "bg-gray-600 hover:bg-gray-700",
        badge: "bg-gray-100 text-gray-800"
      },
      blue: {
        bg: "bg-blue-50",
        border: "border-blue-200",
        text: "text-blue-600",
        button: "bg-blue-600 hover:bg-blue-700",
        badge: "bg-blue-100 text-blue-800"
      },
      purple: {
        bg: "bg-purple-50",
        border: "border-purple-200",
        text: "text-purple-600",
        button: "bg-purple-600 hover:bg-purple-700",
        badge: "bg-purple-100 text-purple-800"
      }
    };
    return colors[color as keyof typeof colors][type as keyof typeof colors.gray];
  };

  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" className="mb-6">
            Built for Property Managers
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Simple Pricing
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Choose the plan that works for your business without any hidden fees or complicated terms. 
            All prices are in Nigerian Naira and include everything you need to get started.
          </p>
  
    
        </div>
      </section>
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
                      onClick={() => { void setCurrentPage("signin") }}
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

      {/* FAQ Section */}
      <section className="py-24 bg-muted/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-6">
              Common Questions
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Here are answers to the questions we hear most often about our pricing and plans.
            </p>
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">Can I change my plan anytime?</h3>
              <p className="text-muted-foreground leading-relaxed">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, 
                and we'll prorate any billing differences so you only pay for what you use.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">What payment methods do you accept?</h3>
              <p className="text-muted-foreground leading-relaxed">
                We accept all major Nigerian payment methods including bank transfers, debit cards, 
                and mobile money through our Paystack integration.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">Is there a setup fee?</h3>
              <p className="text-muted-foreground leading-relaxed">
                No setup fees for any of our plans. You only pay the monthly subscription fee, 
                and we offer a 30-day money-back guarantee if you're not satisfied.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">Can I cancel anytime?</h3>
              <p className="text-muted-foreground leading-relaxed">
                Yes, you can cancel your subscription at any time. Your account will remain active 
                until the end of your current billing period, and your data stays secure with bank-level encryption.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" className="mb-6">
            Ready to Get Started?
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Join hundreds of Nigerian property managers who trust Proptilet to grow their business.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => { void setCurrentPage("signin") }}
              className="text-lg px-8 py-6"
            >
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
          <div className="flex items-center justify-center space-x-6 text-sm text-primary-foreground/80">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>14-day free trial</span>
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>No credit card required</span>
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
