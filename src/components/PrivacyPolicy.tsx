import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function PrivacyPolicy() {
  return (
    <div className="bg-background">
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-6">Legal</Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground text-lg">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Overview</h2>
            <p className="text-muted-foreground leading-relaxed">
              This Privacy Policy explains how Proptilet ("we", "our", or "us") collects, uses, and protects your
              information when you use our platform. We keep things simple: we only collect the data we need to provide
              our service, and we never sell your data.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed">
              We collect account details you provide (like name, email, company), property and tenant records you add to
              the system, and basic usage data that helps us keep the service reliable and secure. If you make payments
              through integrated providers, those providers handle your card or bank details—we do not store that information.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">How We Use Your Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use your information to run the app, improve features, secure accounts, and provide support. We may send
              you service emails (like receipts or alerts). You can control marketing emails through your settings or the
              unsubscribe link in those emails.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Sharing</h2>
            <p className="text-muted-foreground leading-relaxed">
              We share information with vendors who help us operate the service (like hosting and payments). They only use
              it to provide their services to us. We may also share information if the law requires it or to protect our
              rights and users. We do not sell personal data.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use industry-standard security practices to protect your data. No system is perfect, but we work hard to
              keep your information safe and respond quickly to issues.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed">
              We keep your data while you have an account. If you close your account, we delete or anonymize your data
              within a reasonable period, unless we need to keep it for legal or accounting reasons.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Your Choices</h2>
            <p className="text-muted-foreground leading-relaxed">
              You can update your information from your account settings. You can also request data export or deletion by
              contacting us at privacy@proptilet.com. Some requests may require identity verification.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">International Transfers</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may process and store data in countries other than your own. When we do, we use safeguards to protect
              your information according to this policy.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about this policy, email us at privacy@Proptilet.com.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PrivacyPolicy;


