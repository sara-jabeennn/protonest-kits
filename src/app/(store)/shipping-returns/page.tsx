import type { Metadata } from "next";
import { LegalPage } from "@/components/store/legal-page";

export const metadata: Metadata = { title: "Shipping & Returns" };

export default function ShippingReturnsPage() {
  return (
    <LegalPage title="Shipping & Returns">
      <section>
        <h2>Shipping</h2>
        <p>
          We ship across Pakistan via trusted courier partners. Orders are typically dispatched
          within 1-2 business days of confirmation and delivered within 3-5 business days
          depending on your city. A flat shipping fee applies, and orders above a qualifying
          subtotal ship free — the exact fee is always shown at checkout before you place your
          order.
        </p>
      </section>
      <section>
        <h2>Cash on Delivery</h2>
        <p>
          All orders are paid for in cash when your kit is delivered. Please have the exact total
          shown in your order confirmation ready for our delivery partner.
        </p>
      </section>
      <section>
        <h2>Returns and exchanges</h2>
        <p>
          If your kit arrives with missing or damaged components, contact us within 7 days of
          delivery with your order number and we will arrange a replacement at no extra cost.
          Since kits contain individually sourced electronic components, we&apos;re unable to
          accept returns for change-of-mind once a kit has been opened.
        </p>
      </section>
    </LegalPage>
  );
}
