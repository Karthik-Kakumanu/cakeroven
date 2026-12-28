import type { Metadata } from "next";
import { LegalPage } from "@/components/common/LegalPage";

export const metadata: Metadata = {
  title: "Refund & Order Resolution Policy | Cake Roven, Guntur",
  description:
    "Cake Roven refund policy and step-by-step resolution process for wrong, missing or transit-damaged orders in Guntur.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Cake Roven"
      title="Refund & Resolution Policy"
      intro="All Cake Roven orders are freshly prepared to order and cannot be cancelled or returned for change of mind — however, genuine wrong, missing or damaged items are always reviewed and resolved promptly."
      sections={[
        {
          title: "Wrong, damaged or missing items (Resolution process)",
          paragraphs: [
            "If you receive an incorrect dish, missing item, spilled beverage or transit-damaged cake/order, please report it within 2 hours of delivery by calling or sending a WhatsApp message to +91 99858 95175, or emailing cakeroven@gmail.com.",
            "Include your Order Number, registered mobile number, and clear photos showing the issue and packaging. Please keep the affected item intact until our kitchen manager reviews the report.",
            "Once verified, Cake Roven will resolve eligible issues within 24 hours via a fresh replacement preparation, dispatch of missing items, or an order-value credit / fee adjustment appropriate to the case.",
          ],
        },
        {
          title: "No change-of-mind refunds or exchanges",
          paragraphs: [
            "Because food, beverages, celebration cakes and custom orders are prepared fresh for your confirmed order, Cake Roven does not provide refunds, returns or exchanges for change of mind, flavour preference, incorrect address/contact entry or missed delivery attempts.",
          ],
        },
        {
          title: "No cancellation after order placement",
          paragraphs: [
            "Once an order is confirmed, it cannot be cancelled. Please verify all items, customizations, delivery pin and phone number before placing the order.",
          ],
        },
      ]}
    />
  );
}
