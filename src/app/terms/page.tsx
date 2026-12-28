import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";

export const metadata: Metadata = { title: "Terms & Conditions | Cake Roven", description: "Terms and conditions for ordering from Cake Roven." };

export default function TermsPage() {
  return <LegalPage
    eyebrow="Cake Roven"
    title="Terms & Conditions"
    intro="By browsing this website or placing an order, you agree to these terms. Please review them before confirming your order."
    sections={[
      { title: "Orders and availability", paragraphs: ["Orders are accepted subject to item availability, delivery-zone validation, preparation capacity and confirmation by Cake Roven. Prices, timings and custom-cake designs may be confirmed or adjusted by the bakery team before preparation begins.", "You are responsible for providing accurate contact details, delivery information and any instructions. A delivery may be delayed or be unable to complete if the information or access provided is inaccurate or unavailable."] },
      { title: "Delivery and pickup", paragraphs: ["Delivery is available only within the service area shown at checkout and remains subject to address verification. Delivery times are estimates and can be affected by preparation time, traffic, weather, events or other circumstances outside our control.", "For pickup, please collect your order during the confirmed pickup window and keep your order details available."] },
      { title: "Payment and pricing", paragraphs: ["The total shown at checkout includes the applicable item, delivery, packaging, discount and tax amounts. Cash on Delivery is currently the available payment method unless another method is expressly enabled at checkout."] },
      { title: "No cancellation or refund", paragraphs: ["All confirmed orders are final. We do not accept order cancellations and do not provide refunds, returns or exchanges after an order has been placed. This applies to regular items, custom cakes, party orders and delivery or pickup orders.", "If there is a genuine quality or fulfilment issue, contact Cake Roven promptly with your order details so the team can review the matter. Any resolution is at Cake Roven's discretion and does not create a general right to cancel or receive a refund."] },
    ]}
  />;
}
