import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./components/Dashboard";
import { Properties } from "./components/Properties";
import { Tenants } from "./components/Tenants";
import { Leases } from "./components/Leases";
import { Payments } from "./components/Payments";
import { Maintenance } from "./components/Maintenance";
import { LandingPage } from "./components/LandingPage";
import { AboutPage } from "./components/AboutPage";
import { PricingPage } from "./components/PricingPage";
import { ContactPage } from "./components/ContactPage";
import { PrivacyPolicy } from "./components/PrivacyPolicy";
import { TermsOfService } from "./components/TermsOfService";
import { SubscriptionPage } from "./components/SubscriptionPage";
import { OrganizationSetup } from "./components/OrganizationSetup";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { 
  Building2, 
  Users, 
  FileText, 
  CreditCard, 
  BarChart3, 
  Home, 
  Info, 
  DollarSign, 
  Mail, 
  User,
  Settings,
  ChevronDown,
  Menu,
  X,
  Wrench
} from "lucide-react";

export default function App() {
  const [currentPage, setCurrentPage] = useState("landing");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Authenticated>
        <AuthenticatedApp />
      </Authenticated>
      
      <Unauthenticated>
        <UnauthenticatedApp currentPage={currentPage} setCurrentPage={setCurrentPage} />
      </Unauthenticated>
      
      <Toaster />
    </div>
  );
}

function AuthenticatedApp() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userOrganization = useQuery(api.organizations.getUserOrganization);
  const [activePage, setActivePage] = useState("dashboard");

  if (loggedInUser === undefined || userOrganization === undefined) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If user doesn't have an organization, show setup
  if (!userOrganization) {
    return <OrganizationSetup />;
  }

  // If organization doesn't have active subscription, show subscription page
  if (!userOrganization.subscription || userOrganization.subscription.status !== "active") {
    return <SubscriptionPage organization={userOrganization} />;
  }

  const getPlanVariant = (plan: string) => {
    switch (plan) {
      case "enterprise":
        return "default";
      case "pro":
        return "secondary";
      default:
        return "outline";
    }
  };

  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "properties", label: "Properties", icon: Building2 },
    { id: "tenants", label: "Tenants", icon: Users },
    { id: "leases", label: "Leases", icon: FileText },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "maintenance", label: "Maintenance", icon: Wrench },
  ];

  const renderContent = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;
      case "properties":
        return <Properties />;
      case "tenants":
        return <Tenants />;
      case "leases":
        return <Leases />;
      case "payments":
        return <Payments />;
      case "maintenance":
        return <Maintenance />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader className="border-b">
            <div className="flex items-center space-x-2 px-2 py-2">
              {/* <Building2 className="h-6 w-6 text-primary" /> */}
              <span className="text-lg font-bold text-primary">Proptilet</span>
            </div>
            <div className="px-2 py-1">
              <div className="flex items-center space-x-2">
                {/* <span className="text-sm font-medium text-muted-foreground">{userOrganization.name}</span> */}
                <span className="text-sm font-medium text-muted-foreground">Plan</span>
                <Badge variant={getPlanVariant(userOrganization.subscription.plan)} className="text-xs">
                  {userOrganization.subscription.plan.toUpperCase()}
                </Badge>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          onClick={() => setActivePage(item.id)}
                          isActive={activePage === item.id}
                          className="w-full justify-start gap-4"
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          
          <SidebarFooter className="border-t p-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start h-auto p-2">
                  <Avatar className="h-8 w-8 mr-3">
                    <AvatarImage src="" alt={loggedInUser?.name || "User"} />
                    <AvatarFallback>
                      {loggedInUser?.name?.charAt(0) || loggedInUser?.email?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium">{loggedInUser?.name || "User"}</span>
                    <span className="text-xs text-muted-foreground">{loggedInUser?.email}</span>
                  </div>
                  <ChevronDown className="h-4 w-4 ml-auto" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{loggedInUser?.name || "User"}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {loggedInUser?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <SignOutButton />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center justify-between px-4">
              <div className="flex items-center space-x-4">
                <SidebarTrigger />
                <Separator orientation="vertical" className="h-6" />
                <div>
                  <h1 className="text-lg font-semibold">
                    {navigationItems.find(item => item.id === activePage)?.label || "Dashboard"}
                  </h1>
                </div>
              </div>
            </div>
          </header>
          
          <main className="flex-1 p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">
                {/* <span className="text-sm font-medium text-muted-foreground"></span> */}
           
                Welcome back, {userOrganization.name || loggedInUser?.email?.split('@')[0]}!
              </h2>
              <p className="text-muted-foreground">
                Manage your rental properties and tenants
              </p>
            </div>
            
            {renderContent()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function UnauthenticatedApp({ currentPage, setCurrentPage }: { currentPage: string, setCurrentPage: (page: string) => void }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: "landing", label: "Home", icon: Home },
    { id: "about", label: "About", icon: Info },
    { id: "pricing", label: "Pricing", icon: DollarSign },
    { id: "contact", label: "Contact", icon: Mail },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setCurrentPage("landing")}
          >
            {/* <Building2 className="h-6 w-6 text-primary" /> */}
            <span className="text-xl font-bold text-primary">Proptilet</span>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            {navigationItems.map((item) => {
              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  onClick={() => setCurrentPage(item.id)}
                  className={`flex items-center space-x-2 hover:text-primary/80 hover:bg-transparent ${currentPage === item.id ? 'text-primary' : '' }`}
                >
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </nav>

          <div className="flex items-center space-x-4">
            <Button
              onClick={() => setCurrentPage("signin")}
              className="hidden md:inline-flex"
            >
              Sign In
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentPage === item.id ? "default" : "ghost"}
                    onClick={() => {
                      setCurrentPage(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start"
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    <span>{item.label}</span>
                  </Button>
                );
              })}
              <Separator className="my-2" />
              <Button
                onClick={() => {
                  setCurrentPage("signin");
                  setMobileMenuOpen(false);
                }}
                className="w-full"
              >
                Sign In
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {currentPage === "landing" && <LandingPage setCurrentPage={setCurrentPage} />}
        {currentPage === "about" && <AboutPage />}
        {currentPage === "pricing" && <PricingPage setCurrentPage={setCurrentPage} />}
        {currentPage === "contact" && <ContactPage />}
        {currentPage === "privacy" && <PrivacyPolicy />}
        {currentPage === "terms" && <TermsOfService />}
        {!["landing","about","pricing","contact","signin"].includes(currentPage) && (
          <div className="min-h-[400px] flex items-center justify-center p-8 text-center">
            <div>
              <h2 className="text-2xl font-bold mb-2">Page not found</h2>
              <p className="text-muted-foreground mb-4">The page you’re looking for doesn’t exist.</p>
              <Button onClick={() => setCurrentPage("landing")}>Back to Home</Button>
            </div>
          </div>
        )}
        {currentPage === "signin" && (
          <div className="flex items-center justify-center min-h-[600px] p-8">
            <div className="w-full max-w-md mx-auto mb-8">
              <SignInForm />
              <div className="text-center mt-4">
                <Button
                  variant="link"
                  onClick={() => setCurrentPage("landing")}
                  className="text-sm"
                >
                  ← Back to Home
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-muted/50 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                {/* <Building2 className="h-6 w-6 text-primary" /> */}
                <span className="text-xl font-bold text-primary">Proptilet</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Nigeria's leading property management platform for landlords and property managers.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Button variant="link" className="h-auto p-0 justify-start" onClick={() => setCurrentPage("about")}>
                    About
                  </Button>
                </li>
                <li>
                  <Button variant="link" className="h-auto p-0 justify-start" onClick={() => setCurrentPage("pricing")}>
                    Pricing
                  </Button>
                </li>
                <li>
                  <Button variant="link" className="h-auto p-0 justify-start">
                    Features
                  </Button>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Support</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Button variant="link" className="h-auto p-0 justify-start" onClick={() => setCurrentPage("contact")}>
                    Contact
                  </Button>
                </li>
                <li>
                  <Button variant="link" className="h-auto p-0 justify-start">
                    Help Center
                  </Button>
                </li>
                <li>
                  <Button variant="link" className="h-auto p-0 justify-start">
                    Documentation
                  </Button>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Button 
                    variant="link" 
                    className="h-auto p-0 justify-start"
                    onClick={() => setCurrentPage("privacy")}
                  >
                    Privacy Policy
                  </Button>
                </li>
                <li>
                  <Button 
                    variant="link" 
                    className="h-auto p-0 justify-start"
                    onClick={() => setCurrentPage("terms")}
                  >
                    Terms of Service
                  </Button>
                </li>
              </ul>
            </div>
          </div>
          
          <Separator className="my-8" />
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Proptilet. All rights reserved. | Powered by <a href="https://www.limtechylab.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Limtechy Lab</a></p>
          </div>
        </div>
      </footer>
    </>
  );
}
