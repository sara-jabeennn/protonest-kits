import type { Metadata } from "next";
import { LegalPage } from "@/components/store/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <section>
        <h2>Information we collect</h2>
        <p>
          When you register or place an order, we collect your name, email address, phone number,
          and shipping address. We never collect payment card details, since ProtoNest Kits
          currently operates on a Cash on Delivery basis only.
        </p>
      </section>
      <section>
        <h2>How we use your information</h2>
        <p>
          Your information is used to create your account, process and deliver your orders,
          respond to support requests, and maintain accurate order history. We do not sell your
          personal information to third parties.
        </p>
      </section>
      <section>
        <h2>Data security</h2>
        <p>
          Passwords are hashed before storage and are never stored or transmitted in plain text.
          Session cookies are HTTP-only and marked secure in production. Access to admin data is
          restricted to authorised administrator accounts only.
        </p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>
          You may review or update your profile information at any time from your account page.
          To request deletion of your account or data, contact us using the details on our{" "}
          <a href="/contact" className="text-accent hover:underline">
            contact page
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
