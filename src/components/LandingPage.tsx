import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Building2, 
  Users, 
  CreditCard, 
  FileText, 
  BarChart3, 
  Wrench, 
  CheckCircle, 
  Star,
  ArrowRight,
  Shield,
  Zap,
  Globe
} from "lucide-react";

interface LandingPageProps {
  setCurrentPage: (page: string) => void;
}

export function LandingPage({ setCurrentPage }: LandingPageProps) {
  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-24">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <Badge variant="secondary" className="mb-6">
              Built for Property Managers
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6">
              Organize Your Properties
              <span className="text-primary block">In One Place</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              Track tenants, collect rent, and manage leases without the hassle. We built this for property managers who want to get things done without dealing with complicated software and spreadsheets.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button 
                size="lg" 
                onClick={() => setCurrentPage("signin")}
                className="text-lg px-8 py-6"
              >
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            <div className="flex items-center justify-center space-x-6 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span>Track multiple properties</span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span>Payment reminders</span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span>Income overview</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="outline" className="mb-4">
            About Proptilet
          </Badge>
          <h2 className="text-4xl font-bold text-foreground mb-6">
            We solve real problems
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Managing properties in Nigeria is hard because spreadsheets break and paper records get lost. 
            We built Proptilet to fix these problems without adding fancy features you don't need. 
            Just the tools that actually work for your business.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div className="text-center">
              <div className="w-8 h-8 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">50+ Properties</h3>
              <p className="text-sm text-muted-foreground">Managed across Nigeria</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">₦100M+ Collected</h3>
              <p className="text-sm text-muted-foreground">In rent payments</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">1,000+ Tenants</h3>
              <p className="text-sm text-muted-foreground">Happy customers</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <Badge variant="outline" className="mb-4">
              Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              What you get
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Six tools that actually work without any fluff or complicated setup. Everything you need to manage properties in Nigeria, 
              designed by people who understand the challenges you face every day.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Building2,
                title: "Properties",
                description: "Add your properties and track units while monitoring occupancy rates in real-time.",
                color: "text-blue-600"
              },
              {
                icon: Users,
                title: "Tenants",
                description: "Store tenant information, track lease agreements, and communicate directly through the platform.",
                color: "text-green-600"
              },
              {
                icon: CreditCard,
                title: "Rent Collection",
                description: "Track payments automatically, send reminders when needed, and handle overdue accounts efficiently.",
                color: "text-yellow-600"
              },
              {
                icon: FileText,
                title: "Leases",
                description: "Create and manage lease agreements with automatic renewal tracking and expiration alerts.",
                color: "text-purple-600"
              },
              {
                icon: BarChart3,
                title: "Reports",
                description: "Generate detailed reports on your income and expenses to understand what's actually profitable.",
                color: "text-indigo-600"
              },
              {
                icon: Wrench,
                title: "Maintenance",
                description: "Log maintenance requests, track repair progress, and coordinate with contractors seamlessly.",
                color: "text-orange-600"
              }
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md">
                  <CardHeader className="text-center pb-4">
                    <div className={`mx-auto w-8 h-8 rounded-full bg-muted flex items-center justify-center mb-4 group-hover:scale-150 transition-transform duration-300`}>
                      <Icon className={`h-4 w-4 text-primary`} />
                    </div>
                    <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <CardDescription className="text-base leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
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
            Ready to start?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Try it free for 14 days. No credit card needed. Cancel anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => setCurrentPage("signin")}
              className="text-lg px-8 py-6 bg-transparent"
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
              <span>No setup fees</span>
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
