import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Target, 
  Eye, 
  Handshake, 
  Zap, 
  Users, 
  Globe, 
  Lightbulb,
  Building2,
  Heart,
  Award,
  CheckCircle
} from "lucide-react";

export function AboutPage() {
  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" className="mb-6">
            About Us
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            About Proptilet
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            We're building better tools for property management in Nigeria because we know how frustrating 
            it can be to manage properties with outdated systems that don't understand the local market.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-6">Our Story</h2>
              <div className="space-y-6 text-muted-foreground leading-relaxed">
                <p className="text-lg">
                  Proptilet started because our founders were tired of struggling with spreadsheets and paper records 
                  while managing their own properties. They knew there had to be a better way to handle the unique challenges 
                  of property management in Nigeria, from local regulations to payment methods that actually work here.
                </p>
                <p className="text-lg">
                  In 2024, we decided to build something different - a solution that understands how property management 
                  actually works in Lagos, Abuja, Port Harcourt, and other Nigerian cities. Today, hundreds of property 
                  managers use our platform to collect over ₦2 billion in rent annually while providing better experiences 
                  for thousands of tenants across the country.
                </p>
              </div>
            </div>
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-3xl font-bold text-foreground mb-4">Made in Nigeria</h3>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  Built by Nigerians, for Nigerians. We understand the local market and 
                  the unique challenges of property management in our country.
                </p>
                <div className="mt-8 flex items-center justify-center space-x-4">
                  <Badge variant="secondary" className="px-4 py-2">
                    🇳🇬 Local Expertise
                  </Badge>
                  <Badge variant="secondary" className="px-4 py-2">
                    💡 Innovation
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>


      {/* Values */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="outline" className="mb-4">
            Our Values
          </Badge>
          <h2 className="text-4xl font-bold text-foreground mb-6">What we believe</h2>
          <p className="text-lg text-muted-foreground mb-12 max-w-3xl mx-auto">
            We believe in building trust through transparent pricing and clear communication. 
            We focus on empowering property managers with tools that actually work, designed specifically 
            for the Nigerian market. Most importantly, we think powerful software should be simple to use 
            because complexity gets in the way of getting things done.
          </p>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-24 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Questions about Proptilet?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            We'd love to hear from you and help you understand how our platform can make 
            property management easier for your business.
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            className="text-lg px-8 py-6"
          >
            Get in Touch
          </Button>
        </div>
      </section>
    </div>
  );
}
