import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cancellation Policy | Cake Roven", description: "Cake Roven order cancellation guidance." };

export default function CancellationPolicyPage() {
  return <main className="mx-auto max-w-3xl px-4 py-12 text-[#4A2B26] sm:py-16"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#D54F62]">Cake Roven</p><h1 className="mt-2 font-serif text-4xl font-semibold">Cancellation Policy</h1><p className="mt-5 leading-7 text-[#5E4842]">Please contact Cake Roven as soon as possible if you need to change or cancel an order. Cancellation or refund availability depends on payment status and whether preparation or delivery has started.</p><p className="mt-4 leading-7 text-[#5E4842]">Custom cakes, party enquiries and time-sensitive orders require direct confirmation because preparation may begin in advance. Our team will confirm the available option for your order.</p></main>;
}
