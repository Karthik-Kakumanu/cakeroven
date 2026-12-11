"use client";

import { useRouter } from "next/navigation";
import { CheckoutModal } from "@/components/checkout/CheckoutModal";

export default function CheckoutPage() {
  const router = useRouter();

  return <CheckoutModal fullPage onClose={() => router.push("/cart")} />;
}
