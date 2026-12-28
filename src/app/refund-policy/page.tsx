import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";

export const metadata: Metadata = { title: "Refund Policy | Cake Roven", description: "Cake Roven refund and return policy." };

export default function RefundPolicyPage() {
  return <LegalPage eyebrow="Cake Roven" title="Refund Policy" intro="All Cake Roven orders are prepared for the customer and are final once placed." sections={[{ title: "No refunds, returns or exchanges", paragraphs: ["Cake Roven does not provide refunds, returns or exchanges for food, beverages, cakes, custom cakes, party orders or any other confirmed order. We also do not provide partial refunds for unused items, changes of mind, incorrect selections or missed delivery or pickup."] }, { title: "No cancellation after placing an order", paragraphs: ["Once an order is confirmed, it cannot be cancelled. This policy applies whether the order is for delivery or pickup and whether preparation has started or not."] }, { title: "Quality or fulfilment concerns", paragraphs: ["If there is a genuine issue with the quality or fulfilment of an order, contact us promptly with your order number, phone number and a clear description of the issue. Cake Roven will review the concern and decide any remedy at its discretion. Please do not discard the affected item until the team has responded."] }]} />;
}
