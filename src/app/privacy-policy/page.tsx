import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy | Cake Roven", description: "How Cake Roven handles customer, order and delivery information." };

export default function PrivacyPolicyPage() {
  return <main className="mx-auto max-w-3xl px-4 py-12 text-[#4A2B26] sm:py-16"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#D54F62]">Cake Roven</p><h1 className="mt-2 font-serif text-4xl font-semibold">Privacy Policy</h1><p className="mt-5 leading-7 text-[#5E4842]">We use the details you provide—such as name, phone number, address, order information and delivery location—to process orders, support delivery, maintain your account and provide loyalty benefits.</p><h2 className="mt-8 font-serif text-2xl font-semibold">Your data</h2><p className="mt-2 leading-7 text-[#5E4842]">Customer and order history is stored in our production database for these services. We do not use browser storage as the source of truth for your account, saved addresses or order history. Contact us to request correction or deletion where applicable.</p></main>;
}
