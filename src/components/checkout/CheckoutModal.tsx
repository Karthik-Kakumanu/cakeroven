"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { triggerCelebrationConfetti } from "@/lib/confetti";
import { useCartStore } from "@/store/cart-store";
import { useOrderStore } from "@/store/order-store";
import { useUserStore } from "@/store/user-store";
import { Order, PaymentMethod } from "@/types/cafe";
import { STORE_CONFIG } from "@/store/store-config";
import { formatINR } from "@/lib/utils";
import {
  CAKE_ROVEN_LOCATION,
  MAX_GUNTUR_DELIVERY_RADIUS_KM,
  calculateDistanceKm,
  isWithinGunturCity,
} from "@/components/maps/GoogleMapLocationPicker";
import { isWithinDeliveryRadius } from "@/lib/delivery-coverage";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import { AddressSelectorModal } from "@/components/modal/AddressSelectorModal";
import {
  X,
  Bike,
  Store,
  CreditCard,
  QrCode,
  AlertTriangle,
  Lock,
  Sparkles,
  MapPin,
  Check,
} from "lucide-react";

interface CheckoutModalProps {
  onClose: () => void;
  fullPage?: boolean;
}

export function CheckoutModal({ onClose, fullPage = false }: CheckoutModalProps) {
  const router = useRouter();
  const {
    items,
    orderType,
    setOrderType,
    getSubtotal,
    getDeliveryFee,
    getPackagingFee,
    getTax,
    getDiscount,
    getTotal,
    appliedCoupon,
    clearCart,
  } = useCartStore();

  const { placeOrder } = useOrderStore();
  const storeOpen = useDemoSettingsStore((state) => state.storeOpen);
  const { isAuthenticated, profile, savedAddresses, selectedAddressId, setSelectedAddress, updateProfile, addAddress, updateAddress } =
    useUserStore();

  const activeAddr =
    savedAddresses.find((a) => a.id === selectedAddressId) || savedAddresses[0];

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [orderNotes, setOrderNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpExpiresAt, setOtpExpiresAt] = useState(0);
  const [remainingOtpSeconds, setRemainingOtpSeconds] = useState(0);
  const [phoneVerified, setPhoneVerified] = useState(Boolean(isAuthenticated && profile.phone));
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [checkoutAccountAction, setCheckoutAccountAction] = useState<"create-account" | "">("");
  const [policyAccepted, setPolicyAccepted] = useState(false);
  // Kept as compatibility aliases for the existing markup while the live OTP UI below is used.
  const demoOtp = "";
  const demoOtpEnabled = true;
  const setDemoOtp = (_value: string) => setOtpRequested(false);

  // Form states
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [flat, setFlat] = useState(activeAddr?.flat || "");
  const [street, setStreet] = useState(
    activeAddr?.street || ""
  );
  const [landmark, setLandmark] = useState(
    activeAddr?.landmark || ""
  );
  const [city, setCity] = useState(activeAddr?.city || "Guntur");
  const [pincode, setPincode] = useState(activeAddr?.pincode || "522006");

  useEffect(() => {
    if (!isAuthenticated || !profile.phone) return;
    setName(profile.name); setPhone(profile.phone.replace(/\D/g, "").slice(-10)); setPhoneVerified(true);
  }, [isAuthenticated, profile.name, profile.phone]);

  useEffect(() => {
    if (!activeAddr) return;
    setFlat(activeAddr.flat || "");
    setStreet(activeAddr.street || "");
    setLandmark(activeAddr.landmark || "");
    setCity(activeAddr.city || "Guntur");
    setPincode(activeAddr.pincode || "522006");
  }, [activeAddr]);

  const subtotal = getSubtotal();
  const deliveryFee = getDeliveryFee();
  const packagingFee = getPackagingFee();
  const tax = getTax();
  const discount = getDiscount();
  const total = getTotal();

  // Strict Guntur City delivery check
  const deliveryEligibility = isWithinGunturCity(
    activeAddr?.latitude,
    activeAddr?.longitude,
    city,
    pincode,
    true,
  );
  const deliveryDistanceKm =
    activeAddr?.latitude != null &&
    activeAddr.longitude != null &&
    Number.isFinite(activeAddr.latitude) &&
    Number.isFinite(activeAddr.longitude)
      ? calculateDistanceKm(
          activeAddr.latitude,
          activeAddr.longitude,
          CAKE_ROVEN_LOCATION.lat,
          CAKE_ROVEN_LOCATION.lng
        )
      : null;
  const isOutsideDeliveryRadius =
    deliveryDistanceKm != null &&
    !isWithinDeliveryRadius(deliveryDistanceKm, MAX_GUNTUR_DELIVERY_RADIUS_KM);
  const canPlaceOrder = storeOpen && phoneVerified && policyAccepted && (orderType === "delivery" ? deliveryEligibility.isDeliverable : STORE_CONFIG.pickupEnabled);

  useEffect(() => {
    if (!otpExpiresAt) return;
    const updateExpiry = () => setRemainingOtpSeconds(Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000)));
    updateExpiry();
    const timer = window.setInterval(updateExpiry, 1000);
    return () => window.clearInterval(timer);
  }, [otpExpiresAt]);

  const sendOtp = async () => {
    const normalizedPhone = phone.replace(/\D/g, "").slice(-10);
    if (normalizedPhone.length !== 10) { setOtpError("Enter a valid 10-digit mobile number."); return; }
    setOtpSending(true); setOtpError(""); setCheckoutAccountAction(""); setPhoneVerified(false);
    try {
      const response = await fetch("/api/auth/request-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: normalizedPhone, name: name.trim(), purpose: "checkout" }) });
      const data = (await response.json().catch(() => ({}))) as { message?: string; action?: "create-account" };
      if (!response.ok) { setCheckoutAccountAction(data.action || ""); throw new Error(data.message || "Unable to send the WhatsApp verification code."); }
      setPhone(normalizedPhone); setEnteredOtp(""); setOtpRequested(true); setOtpExpiresAt(Date.now() + 600000);
    } catch (error) { setOtpError(error instanceof Error ? error.message : "Unable to send the WhatsApp verification code."); }
    finally { setOtpSending(false); }
  };

  const verifyOtp = async () => {
    if (!otpRequested || remainingOtpSeconds <= 0) { setOtpError("This verification code expired. Request a new one."); return; }
    if (enteredOtp.length !== 6) { setOtpError("Enter the 6-digit code sent to WhatsApp."); return; }
    setOtpSending(true); setOtpError("");
    try {
      const response = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, otp: enteredOtp, name: name.trim(), purpose: "checkout" }) });
      const data = (await response.json().catch(() => ({}))) as { message?: string; card?: { name: string; phone: string; memberCode: string; currentStamps: number; totalRewards: number } };
      if (!response.ok) throw new Error(data.message || "That verification code is incorrect or expired.");
      if (data.card) {
        useUserStore.getState().setLoyaltyCard(data.card);
        useUserStore.getState().signIn({ name: data.card.name || name.trim(), phone: data.card.phone || `+91 ${phone}`, email: profile.email || "" });
      }
      setPhoneVerified(true); setOtpError("");
    } catch (error) { setOtpError(error instanceof Error ? error.message : "Unable to verify the code right now."); }
    finally { setOtpSending(false); }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) { alert("Your cart is empty. Add a menu item before reviewing checkout."); return; }
    if (!storeOpen) {
      alert("Cake Roven is currently paused. Please try again shortly.");
      return;
    }
    if (!name.trim() || !phone.trim()) {
      alert("Please enter customer name and phone number.");
      return;
    }
    if (!phoneVerified) { alert("Verify your phone number before continuing."); return; }
    if (!policyAccepted) { alert("Please accept the Terms & Conditions and confirm the no-refund, no-cancellation policy before placing your order."); return; }

    updateProfile({ name: name.trim(), phone: `+91 ${phone.replace(/\D/g, "").slice(-10)}` });
    if (orderType === "delivery" && flat.trim() && street.trim()) {
      const existing = activeAddr;
      if (existing) setSelectedAddress(existing.id);
      else addAddress({ tag: "Home", flat: flat.trim(), street: street.trim(), landmark: landmark.trim(), city: city.trim(), pincode: pincode.trim(), isDefault: true });
    }

    if (orderType === "delivery" && !deliveryEligibility.isDeliverable) {
      alert(`Delivery eligibility is unavailable for this address: ${deliveryEligibility.reason}\n\nReview the Guntur delivery address. Store pickup has not been confirmed.`);
      return;
    }

    setIsSubmitting(true);

    const orderId = `ord-${Date.now().toString().slice(-4)}`;
    const orderNumber = `CR-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      createdAt: new Date().toISOString(),
      status: "placed",
      orderType,
      customer: {
        name,
        phone,
        deliveryAddress:
          orderType === "delivery"
            ? {
                flat,
                street,
                landmark,
                city,
                pincode,
                 ...(activeAddr?.latitude != null && activeAddr.longitude != null ? { latitude: activeAddr.latitude, longitude: activeAddr.longitude } : {}),
              }
            : undefined,
      },
      items: [...items],
      subtotal,
      deliveryFee,
      packagingFee,
      tax,
      discount,
      deliveryTip: 0,
      couponCode: appliedCoupon?.code,
      total,
      specialInstructions: orderNotes,
      paymentMethod,
      estimatedDeliveryTime:
        orderType === "delivery" ? "Pending store confirmation" : "Pickup time pending",
      deliveryPartner: undefined,
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });
      const data = (await response.json().catch(() => ({}))) as { message?: string; errorId?: string };
      if (!response.ok) throw new Error(`${data.message || "Unable to place your order."}${data.errorId ? ` Reference: ${data.errorId}` : ""}`);
      if (orderType === "delivery" && activeAddr) {
        updateAddress(activeAddr.id, {
          flat: flat.trim(),
          street: street.trim(),
          landmark: landmark.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
          isDefault: true,
        });
      }
      placeOrder(newOrder);
    } catch (error) {
      setIsSubmitting(false);
      alert(error instanceof Error ? error.message : "Unable to place your order. Please try again.");
      return;
    }
    try {
      triggerCelebrationConfetti();
    } catch {}
    clearCart();
    setIsSubmitting(false);
    onClose();
    router.push("/orders");
  };

  useEffect(() => {
    if (fullPage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [fullPage, onClose]);

  return (
    <div className={fullPage ? "flex min-h-[calc(100dvh-118px)] justify-center bg-[#FAF7F2] px-0 py-0 sm:px-6 sm:py-8" : "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4 animate-in fade-in duration-200"}>
      {!fullPage && <div className="fixed inset-0" onClick={onClose} />}

      <div className={`relative z-10 flex w-full flex-col overflow-hidden bg-[#FAF7F2] ${fullPage ? "max-w-3xl sm:rounded-3xl sm:border sm:border-[#E8DCB8] sm:shadow-floating" : "max-h-[92dvh] max-w-xl rounded-3xl border border-[#E8DCB8] shadow-floating"}`}>
        {/* Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-[#E8DCB8] flex items-center justify-between">
          <div>
            <h1 className="font-serif text-xl font-bold text-[#2B1D14]">
              Checkout
            </h1>
            <span className="text-xs text-[#7A5E38]">
              Cake Roven • Artisan Café &amp; Bakehouse
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-10 h-10 rounded-full bg-[#FAF7F2] hover:bg-[#E8DCB8] text-[#2B1D14] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2 bg-[#F5EFE6] border-b border-[#E8DCB8] text-[11px] text-[#783C2D]">
          Delivery is available only within {STORE_CONFIG.deliveryRadiusKm} km of Cake Roven in Guntur. Your map pin is checked live.
        </div>

        {/* Scrollable Form Content */}
        <form
          id="checkout-form"
          onSubmit={handlePlaceOrder}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5"
        >
          <section className="space-y-3 rounded-2xl border border-[#f0e1e2] bg-white p-4">
            <div><label className="text-xs font-bold text-[#2B1D14]">1. Customer details</label><p className="mt-1 text-[10px] text-[#806c63]">{isAuthenticated ? "Saved account details are ready for checkout." : "We use your phone number to confirm the order."}</p></div>
            <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name *" className="min-h-11 w-full rounded-xl border border-[#E8DCB8] bg-[#fffdfc] px-3 text-base sm:text-xs outline-none focus:border-[#D54F62]" />
            <div className="flex gap-2"><span className="flex min-h-11 items-center rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#563a35]">+91</span><input required type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(event) => { setPhone(event.target.value.replace(/\D/g, "").slice(-10)); setPhoneVerified(false); setOtpRequested(false); setCheckoutAccountAction(""); setDemoOtp(""); }} placeholder="10-digit mobile number *" className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#E8DCB8] px-3 text-base sm:text-xs outline-none focus:border-[#D54F62]" />{!phoneVerified && <button type="button" onClick={sendOtp} disabled={otpSending} className="min-h-11 rounded-xl bg-[#D54F62] px-3 text-[11px] font-bold text-white disabled:opacity-45">{otpRequested ? "Send again" : "Send code"}</button>}</div>
            {demoOtp && !phoneVerified && <div className="flex flex-wrap items-center gap-2"><input value={enteredOtp} onChange={(event) => setEnteredOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="6-digit code" className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#E8DCB8] px-3 text-base sm:text-xs tracking-[.2em]" /><button type="button" onClick={verifyOtp} className="min-h-11 rounded-xl border border-[#ead3d6] px-3 text-[11px] font-bold text-[#783C2D]">Verify</button><span className="text-[10px] text-[#806c63]">{remainingOtpSeconds}s</span><p className="w-full rounded-lg bg-[#FFF3F5] px-2.5 py-2 text-[10px] font-semibold text-[#8d4650]">Temporary demo OTP: <strong>{demoOtp}</strong> · expires in 2 minutes.</p></div>}
            {otpRequested && !phoneVerified && <div className="flex flex-wrap items-center gap-2"><input value={enteredOtp} onChange={(event) => setEnteredOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit WhatsApp code" className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#E8DCB8] px-3 text-base sm:text-xs tracking-[.2em]" /><button type="button" onClick={() => void verifyOtp()} disabled={otpSending} className="min-h-11 rounded-xl border border-[#ead3d6] px-3 text-[11px] font-bold text-[#783C2D] disabled:opacity-60">{otpSending ? "Checking…" : "Verify"}</button><span className="text-[10px] text-[#806c63]">{remainingOtpSeconds}s</span><p className="w-full rounded-lg bg-[#FFF3F5] px-2.5 py-2 text-[10px] font-semibold text-[#8d4650]">A WhatsApp verification code was sent. It expires in 10 minutes.</p></div>}
            {checkoutAccountAction === "create-account" && <p className="rounded-lg bg-[#FFF3F5] px-2.5 py-2 text-[10px] font-semibold text-[#8d4650]">Create your Cake Roven account first, then return here to continue checkout. <a href="/login?mode=signup" className="underline underline-offset-2">Create account</a></p>}
            {phoneVerified && <p role="status" className="text-[10px] font-semibold text-emerald-700">Phone verified and saved to your account.</p>}
            {otpError && <p role="alert" className="text-[10px] text-rose-700">{otpError}</p>}
          </section>
          {/* Order Mode Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
              2. Fulfillment Method
            </label>
            <div className={`grid gap-3 ${STORE_CONFIG.pickupEnabled ? "grid-cols-2" : "grid-cols-1"}`}>
              <button
                type="button"
                onClick={() => setOrderType("delivery")}
                className={`flex items-center justify-center gap-2 p-3 rounded-2xl border font-bold text-xs transition-all ${
                  orderType === "delivery"
                    ? "bg-[#2B1D14] text-white border-[#2B1D14] shadow-sm"
                    : "bg-white text-[#5C4326] border-[#E8DCB8] hover:border-[#B89B6C]"
                }`}
              >
                <Bike className="w-4 h-4" />
                <span>Doorstep Delivery</span>
              </button>
              {STORE_CONFIG.pickupEnabled && <button type="button" onClick={() => setOrderType("pickup")} className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold transition-all ${orderType === "pickup" ? "border-[#2B1D14] bg-[#2B1D14] text-white shadow-sm" : "border-[#E8DCB8] bg-white text-[#5C4326] hover:border-[#B89B6C]"}`}><Store className="h-4 w-4" /><span>Café Counter Pickup</span></button>}
            </div>
            {!STORE_CONFIG.pickupEnabled && <p className="text-[10px] text-[#846b65]">Store pickup is not enabled because it has not been confirmed in the current store configuration.</p>}
          </div>

          {/* Delivery Address (Swiggy Saved Address Selector) */}
          {orderType === "delivery" && (
            <div className="space-y-3 p-4 rounded-2xl bg-white border border-[#E8DCB8]/80 shadow-xs">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                  3. Delivery Address
                </label>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {STORE_CONFIG.deliveryRadiusKm} km service area · Guntur only
                </span>
              </div>

              {deliveryDistanceKm != null && (
                <p className="text-[11px] font-semibold text-[#7A5E38]">
                  Selected pin: {deliveryDistanceKm.toFixed(2)} km straight-line from Cake Roven.
                </p>
              )}

              {/* Strict Guntur City Notice or Warning */}
              {!deliveryEligibility.isDeliverable ? (
                <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-900 space-y-1.5 animate-in fade-in">
                  <div className="flex items-center gap-2 font-bold text-xs text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>
                      {isOutsideDeliveryRadius
                        ? "Sorry, we don't deliver to this location"
                        : "Store location verification is pending"}
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-700 leading-relaxed">
                    {isOutsideDeliveryRadius && deliveryDistanceKm != null
                      ? `${deliveryDistanceKm.toFixed(2)} km from Cake Roven. Delivery is limited to ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km straight-line.`
                      : deliveryEligibility.reason}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    {STORE_CONFIG.pickupEnabled ? <button type="button" onClick={() => setOrderType("pickup")} className="rounded-xl bg-[#2B1D14] px-3 py-1.5 text-[11px] font-bold text-white">Switch to confirmed pickup</button> : <span className="text-[10px] font-semibold text-rose-800">Please review the address. Pickup has not been confirmed by the store.</span>}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Within the {STORE_CONFIG.deliveryRadiusKm} km delivery radius · Guntur</span>
                </div>
              )}

              {/* Saved Address Quick Selectors */}
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setShowAddressPicker(true)} className="min-h-11 rounded-xl border border-[#D54F62] bg-[#FFF3F5] px-3 text-[11px] font-bold text-[#9f4755]">
                  {savedAddresses.length ? "Choose saved pin" : "Add delivery pin"}
                </button>
                {savedAddresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddress(addr.id);
                        setFlat(addr.flat);
                        setStreet(addr.street);
                        setLandmark(addr.landmark || "");
                        setCity(addr.city);
                        setPincode(addr.pincode);
                      }}
                      aria-pressed={isSelected}
                      className={`min-h-11 min-w-0 flex-1 basis-[calc(50%-0.5rem)] rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                        isSelected
                          ? "bg-[#FEEBC8]/40 border-[#D54F62] font-bold"
                          : "bg-[#FAF7F2] border-[#E8DCB8] text-[#5C4326]"
                      }`}
                    >
                      <span className="block text-[11px] font-bold">{addr.tag}</span>
                      <span className="block line-clamp-2 break-words text-[10px] text-[#7A5E38]">
                        {[addr.flat, addr.street].filter(Boolean).join(", ")}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-1">
                    <input
                      type="text"
                      required
                      value={flat}
                      onChange={(e) => setFlat(e.target.value)}
                      autoComplete="address-line2"
                      placeholder="Flat / Floor *"
                      className="min-h-11 w-full text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      autoComplete="address-line1"
                      placeholder="Street / Area Name *"
                      className="min-h-11 w-full text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark (Optional)"
                    className="min-h-11 w-full text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    autoComplete="address-level2"
                    className="min-h-11 w-full text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
                  />
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    autoComplete="postal-code"
                    className="min-h-11 w-full text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Payment Method Selector */}
          <div className="space-y-3 p-4 rounded-2xl bg-white border border-[#E8DCB8]/80 shadow-xs">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                {orderType === "delivery" ? "4" : "3"}. Payment Options
              </label>
              <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <Lock className="w-3 h-3 text-emerald-600" />
                Encrypted Checkout
              </span>
            </div>

            <div className="space-y-2">
              <label
                aria-disabled="true"
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === "upi"
                    ? "border-[#D54F62] bg-[#FEEBC8]/30 shadow-xs"
                  : "border-[#E8DCB8] bg-[#FAF7F2]/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#2B1D14] text-amber-300 flex items-center justify-center">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#2B1D14] block">
                      Instant UPI (Google Pay / PhonePe / Paytm)
                    </span>
                    <span className="text-[10px] text-[#7A5E38]">
                      Online UPI is temporarily unavailable
                    </span>
                  </div>
                </div>
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === "upi"
                      ? "border-[#D54F62] bg-[#D54F62]"
                      : "border-[#B89B6C]"
                  }`}
                >
                  {paymentMethod === "upi" && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </span>
              </label>

              

              <label
                aria-disabled="true"
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === "card"
                    ? "border-[#D54F62] bg-[#FEEBC8]/30 shadow-xs"
                  : "border-[#E8DCB8] bg-[#FAF7F2]/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#2B1D14] text-amber-300 flex items-center justify-center">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#2B1D14] block">
                      Credit / Debit Card (Visa, Mastercard, RuPay)
                    </span>
                    <span className="text-[10px] text-[#7A5E38]">
                      Online card payment is temporarily unavailable
                    </span>
                  </div>
                </div>
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === "card"
                      ? "border-[#D54F62] bg-[#D54F62]"
                      : "border-[#B89B6C]"
                  }`}
                >
                  {paymentMethod === "card" && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </span>
              </label>

              <label
                onClick={() => setPaymentMethod("cod")}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === "cod"
                    ? "border-[#D54F62] bg-[#FEEBC8]/30 shadow-xs"
                    : "border-[#E8DCB8] bg-[#FAF7F2]/50 hover:border-[#B89B6C]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-emerald-100 text-[10px] font-black">₹</div>
                  <div>
                    <span className="block text-xs font-bold text-[#2B1D14]">Cash on Delivery</span>
                    <span className="text-[10px] text-[#7A5E38]">Pay the delivery partner when your order arrives</span>
                  </div>
                </div>
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${paymentMethod === "cod" ? "border-[#D54F62] bg-[#D54F62]" : "border-[#B89B6C]"}`}>
                  {paymentMethod === "cod" && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </label>


            </div>
          </div>

          {/* Delivery Note */}
          <p className="rounded-xl border border-[#f2c5cc] bg-[#FFF3F5] px-3 py-2 text-[11px] font-semibold text-[#783C2D]">
            Cash on Delivery is currently the only available payment method. Please keep the exact amount ready for delivery.
          </p>
          <label className="flex min-h-11 items-start gap-3 rounded-xl border border-[#eadbdd] bg-[#fffdfc] px-3 py-2.5 text-[11px] leading-5 text-[#705950]">
            <input type="checkbox" checked={policyAccepted} onChange={(event) => setPolicyAccepted(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#D54F62]" />
            <span>I agree to the <Link href="/terms" className="font-bold text-[#B34353] underline underline-offset-2">Terms &amp; Conditions</Link>, <Link href="/privacy-policy" className="font-bold text-[#B34353] underline underline-offset-2">Privacy Policy</Link>, and confirm that this order has <Link href="/refund-policy" className="font-bold text-[#B34353] underline underline-offset-2">no refunds or cancellations</Link>.</span>
          </label>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#7A5E38] block">
              Driver / Drop-off Note (Optional)
            </label>
            <input
              type="text"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="e.g. Ring the bell, leave at security gate..."
              className="min-h-11 w-full text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-white"
            />
          </div>
        </form>

        {/* Footer with Place Order Button */}
          <div className="sticky bottom-0 z-20 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5 bg-white border-t border-[#E8DCB8] shadow-lg flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-[#9A7B4F] block">Total Amount</span>
            <span className="font-serif text-xl font-bold text-[#2B1D14]">
              {formatINR(total)}
            </span>
            <details className="mt-1 max-w-[230px] text-[10px] leading-4 text-[#806c63]">
              <summary className="cursor-pointer font-semibold text-[#783C2D]">View price breakdown</summary>
              <div className="mt-1 space-y-0.5" aria-label="Order price breakdown">
                <div className="flex justify-between gap-3"><span>Items</span><span>{formatINR(subtotal)}</span></div>
                <div className="flex justify-between gap-3"><span>Delivery</span><span>{formatINR(deliveryFee)}</span></div>
                {packagingFee > 0 && <div className="flex justify-between gap-3"><span>Packaging</span><span>{formatINR(packagingFee)}</span></div>}
                {discount > 0 && <div className="flex justify-between gap-3 text-emerald-700"><span>Discount</span><span>-{formatINR(discount)}</span></div>}
                <div className="flex justify-between gap-3"><span>GST (5%)</span><span>{formatINR(tax)}</span></div>
              </div>
            </details>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitting || !canPlaceOrder}
            className={`flex-1 max-w-xs flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm shadow-caramel transition-all ${
              canPlaceOrder
                ? "bg-[#D54F62] hover:bg-[#c74458] text-white hover:scale-[1.01] active:scale-[0.98]"
                : "bg-stone-300 text-stone-600 cursor-not-allowed"
            }`}
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Placing order...</span>
              </div>
            ) : !canPlaceOrder ? (
              <div className="flex items-center gap-1.5 text-xs text-center">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>{!storeOpen ? "Store paused" : !phoneVerified ? "Verify phone to continue" : !policyAccepted ? "Accept policies to continue" : STORE_CONFIG.googlePlaceVerified ? `Outside ${STORE_CONFIG.deliveryRadiusKm} km · Switch to Pickup` : "Delivery unavailable · Choose Pickup"}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Place order</span>
              </div>
            )}
          </button>
        </div>
      </div>
      {showAddressPicker && <AddressSelectorModal onClose={() => setShowAddressPicker(false)} />}
    </div>
  );
}
