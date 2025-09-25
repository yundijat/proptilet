import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function TermsOfService() {
  return (
    <div className="bg-background">
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-6">Legal</Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-4">Terms of Service</h1>
          <p className="text-muted-foreground text-lg">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Agreement</h2>
            <p className="text-muted-foreground leading-relaxed">
              By using Proptilet, you agree to these terms. If you are using the service on behalf of a company,
              you confirm you have the authority to bind the company to this agreement.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Accounts</h2>
            <p className="text-muted-foreground leading-relaxed">
              You are responsible for your account and for keeping your login details secure. You must provide accurate
              information and promptly update any changes.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Use of the Service</h2>
            <p className="text-muted-foreground leading-relaxed">
              You may use the service only in compliance with applicable laws. Do not misuse the platform, attempt to
              access it without authorization, or interfere with its normal operation.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Your Content</h2>
            <p className="text-muted-foreground leading-relaxed">
              You own the content you upload. You grant us the rights we need to operate the service, such as storing
              and processing your data to provide features. You are responsible for ensuring you have the necessary
              rights to the content you add.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Payments</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you subscribe to a paid plan, you agree to pay all fees and taxes associated with your subscription.
              Fees are billed in Nigerian Naira and are non-refundable except where required by law or stated otherwise.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Termination</h2>
            <p className="text-muted-foreground leading-relaxed">
              You can cancel your subscription at any time from your account settings. We may suspend or terminate your
              access if you breach these terms, harm other users, or misuse the service.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Disclaimers</h2>
            <p className="text-muted-foreground leading-relaxed">
              We provide the service "as is" and do not guarantee it will always be available or error-free. To the
              extent permitted by law, we disclaim all warranties and are not liable for indirect or consequential
              damages.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Changes</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may update these terms from time to time. If the changes are material, we will notify you. Your
              continued use of the service after the changes take effect means you accept the new terms.
            </p>
          </div>
          <Separator />

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              Questions about these terms? Email us at legal@proptilet.com.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TermsOfService;


