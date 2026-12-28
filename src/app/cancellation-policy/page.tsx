import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";

export const metadata: Metadata = { title: "Cancellation Policy | Cake Roven", description: "Cake Roven order cancellation guidance." };

export default function CancellationPolicyPage() {
  return <LegalPage eyebrow="Cake Roven" title="Cancellation Policy" intro="Cake Roven prepares orders against confirmed requests, so all confirmed orders are final." sections={[{ title: "No cancellations", paragraphs: ["We do not accept cancellations after an order has been placed, including regular menu orders, custom cakes, party orders, delivery orders and pickup orders. Please review your items, address, date and instructions carefully before confirming checkout."] }, { title: "No refunds", paragraphs: ["Because orders are prepared specifically for the confirmed request, we do not issue refunds, returns or exchanges for change of mind, incorrect details, missed delivery or pickup, delays outside our control or an inability to accept the order after confirmation."] }, { title: "Order concerns", paragraphs: ["If you believe there is a genuine quality or fulfilment issue, contact Cake Roven as soon as possible with your order number and details. The team will review the issue and may offer a resolution at its discretion; this does not guarantee a refund or cancellation."] }]} />;
}
