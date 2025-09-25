import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";

/* Features */
import { Dashboard } from "@/components/features/dashboard";
import { Properties } from "@/components/features/properties";
import { Tenants } from "@/components/features/tenants";
import { Leases } from "@/components/features/leases";
import { Payments } from "@/components/features/payments";
import { Maintenance } from "@/components/features/maintenances";
import { SubscriptionPage } from "@/components/features/onboarding/SubscriptionPage";
import { OrganizationSetup } from "@/components/features/onboarding/OrganizationSetup";

/* Public Pages */
import PublicPage from "@/components/public";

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
  User,
  Settings,
  ChevronDown,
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
            <div className="flex items-center justify-between space-x-2 px-2 py-2">
              <h1 className="text-lg font-bold text-primary">Proptilet</h1>
              <Badge variant={getPlanVariant(userOrganization.subscription.plan)} className="text-xs">
                {userOrganization.subscription.plan.toUpperCase()}
              </Badge>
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
  return (
    <PublicPage currentPage={currentPage} setCurrentPage={setCurrentPage} />
  );
}
