import type { Metadata } from "next";
import { LegalPage } from "@/components/store/legal-page";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions">
      <section>
        <h2>Orders and availability</h2>
        <p>
          Every kit&apos;s buildable quantity is calculated from live, shared component inventory.
          Prices and availability are recalculated on our servers at checkout and may occasionally
          differ from what was shown earlier if inventory changed in the meantime.
        </p>
      </section>
      <section>
        <h2>Payment</h2>
        <p>
          ProtoNest Kits currently supports Cash on Delivery only. Payment is collected by our
          delivery partner at the time your order is handed over.
        </p>
      </section>
      <section>
        <h2>Order cancellation</h2>
        <p>
          Orders may be cancelled by our team before they ship, following the order status
          workflow described in your account. Cancelled orders have their component inventory
          restored automatically.
        </p>
      </section>
      <section>
        <h2>Account responsibilities</h2>
        <p>
          You are responsible for maintaining accurate account and shipping information and for
          keeping your password confidential.
        </p>
      </section>
    </LegalPage>
  );
}
