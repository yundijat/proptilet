import { LandingPage } from "@/components/public/LandingPage";
import { AboutPage } from "@/components/public/AboutPage";
import { PricingPage } from "@/components/public/PricingPage";
import { ContactPage } from "@/components/public/ContactPage";
import { PrivacyPolicy } from "@/components/public/PrivacyPolicy";
import { TermsOfService } from "@/components/public/TermsOfService";
import { SignInForm } from "@/components/public/SignInForm";
import { 
    Home, 
    Info, 
    DollarSign, 
    Mail, 
    Menu,
    X,
  } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";


export default function PublicPage({ currentPage, setCurrentPage }: { currentPage: string, setCurrentPage: (page: string) => void }) {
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
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="w-1/3">
                <div className="flex items-center space-x-2 mb-4">
                  {/* <Building2 className="h-6 w-6 text-primary" /> */}
                  <span className="text-xl font-bold text-primary">Proptilet</span>
                </div>
                <p className="text-muted-foreground text-sm">
                  Nigeria's leading property management platform for landlords and property managers.
                </p>
              </div>
              
              <div className="flex flex-col md:flex-row justify-between gap-12">
                <div>
                    <h3 className="font-semibold mb-4 text-foreground">Links</h3>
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
                        <Button variant="link" className="h-auto p-0 justify-start" onClick={() => setCurrentPage("contact")}>
                        Contact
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
