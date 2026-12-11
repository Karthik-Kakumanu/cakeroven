"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, LockKeyhole, Mail, Smartphone, UserRound } from "lucide-react";
import { useUserStore } from "@/store/user-store";

type AuthMode = "signin" | "signup";

export default function CustomerLoginPage() {
  const router = useRouter();
  const signIn = useUserStore((state) => state.signIn);
  const setLoyaltyCard = useUserStore((state) => state.setLoyaltyCard);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    abortRef.current?.abort();
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    if (mode === "signin") {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const response = await fetch("https://cakeroven-crm-backend.onrender.com/api/customer/login-by-phone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }), signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.card) throw new Error(data.message || "No loyalty account was found for this number.");
        const card = data.card;
        setLoyaltyCard(card);
        signIn({ name: card.name, phone: card.phone, email: "" });
        setSubmitted(true);
        navTimerRef.current = window.setTimeout(() => router.push("/profile"), 180);
      } catch (lookupError) {
        if (lookupError instanceof Error && lookupError.name === "AbortError") return;
        setError(lookupError instanceof Error ? lookupError.message : "Unable to load your loyalty details.");
        setLoading(false);
      }
      return;
    }
    signIn({ name: name.trim() || "Cake Roven customer", phone: `+91 ${phone}`, email: email.trim() });
    setSubmitted(true);
    navTimerRef.current = window.setTimeout(() => router.push("/profile"), 180);
  };

  return (
    <main className="min-h-[78vh] bg-[#fffaf9] px-4 py-8 text-[#783C2D] sm:px-6 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-[#f0dde0] bg-white shadow-[0_24px_70px_-42px_rgba(74,39,40,.45)] lg:grid-cols-[.9fr_1.1fr]">
        <section className="relative order-2 overflow-hidden bg-[#783C2D] px-6 py-8 text-[#fff9f5] sm:px-10 sm:py-12 lg:order-1">
          <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-[#e6b7b5]/30" />
          <p className="relative text-[10px] font-bold uppercase tracking-[.22em] text-[#eccdc6]">Your Cake Roven account</p>
          <h1 className="relative mt-3 max-w-sm font-serif text-3xl font-semibold leading-[1.08] sm:mt-4 sm:text-5xl">Your sweetest orders, all in one place.</h1>
          <p className="relative mt-4 max-w-sm text-sm leading-7 text-[#eadbd5] sm:mt-5">Sign in to save addresses, follow orders, collect rewards, and keep your favourite dishes close.</p>
          <div className="relative mt-6 space-y-3 text-sm text-[#f7e9e4] sm:mt-8">{["Faster checkout with saved details", "Rewards and stamps in one place", "Order history and support access"].map((item) => <p key={item} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-white/12"><Check className="h-3.5 w-3.5 text-[#f4c6c4]" /></span>{item}</p>)}</div>
          <p className="relative mt-8 text-[11px] leading-5 text-[#dcbdb5] sm:mt-10">First login? Choose Create account. This browser preview saves your details locally; production OTP and secure account sync can be connected when the backend is ready.</p>
        </section>

        <section className="order-1 px-5 py-7 sm:px-10 sm:py-12 lg:order-2">
          <div className="flex rounded-2xl bg-[#fff4f5] p-1" role="tablist" aria-label="Account access">{(["signin", "signup"] as AuthMode[]).map((item) => <button key={item} type="button" role="tab" aria-selected={mode === item} onClick={() => { setMode(item); setSubmitted(false); }} className={`min-h-11 flex-1 rounded-xl text-sm font-bold transition ${mode === item ? "bg-white text-[#783C2D] shadow-sm" : "text-[#a88780] hover:text-[#783C2D]"}`}>{item === "signin" ? "Sign in" : "Create account"}</button>)}</div>
          <div className="mt-6 sm:mt-8"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D54F62]">{mode === "signin" ? "Welcome back" : "Start your sweet club journey"}</p><h2 className="mt-2 font-serif text-3xl font-semibold">{mode === "signin" ? "Sign in to your account" : "Create your account"}</h2><p className="mt-2 text-sm leading-6 text-[#806c63]">{mode === "signin" ? "Use your mobile number to continue." : "Save your details for a smoother next order."}</p></div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && <label className="block text-xs font-bold text-[#74554f]">Full name<div className="relative mt-2"><UserRound className="absolute left-3 top-3.5 h-4 w-4 text-[#bd9da0]" /><input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="h-12 w-full rounded-xl border border-[#ead9dc] pl-10 pr-3 text-base sm:text-sm font-normal outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15" placeholder="Your name" /></div></label>}
            <label className="block text-xs font-bold text-[#74554f]">Mobile number<div className="mt-2 flex gap-2"><span className="inline-flex h-12 items-center rounded-xl border border-[#ead9dc] bg-[#fffdfc] px-3 text-sm font-semibold">+91</span><div className="relative min-w-0 flex-1"><Smartphone className="absolute left-3 top-3.5 h-4 w-4 text-[#bd9da0]" /><input required value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} type="tel" inputMode="numeric" autoComplete="tel-national" minLength={10} maxLength={10} className="h-12 w-full rounded-xl border border-[#ead9dc] pl-10 pr-3 text-base sm:text-sm font-normal outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15" placeholder="10-digit number" /></div></div></label>
            {mode === "signup" && <label className="block text-xs font-bold text-[#74554f]">Email address <span className="font-normal text-[#bdaaa5]">(optional)</span><div className="relative mt-2"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-[#bd9da0]" /><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" className="h-12 w-full rounded-xl border border-[#ead9dc] pl-10 pr-3 text-base sm:text-sm font-normal outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15" placeholder="you@example.com" /></div></label>}
            {error && <p role="alert" className="rounded-xl border border-[#f1c5cb] bg-[#fff3f5] p-3 text-xs font-semibold leading-5 text-[#a33f4d]">{error}</p>}
            <button type="submit" disabled={loading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#c8475a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60">{loading ? "Finding your loyalty details..." : mode === "signin" ? "Find my loyalty account" : "Create account"}<ArrowRight className="h-4 w-4" /></button>
          </form>
          {submitted && <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-[#eef8ef] p-3 text-xs font-semibold text-[#557b5a]"><LockKeyhole className="h-4 w-4" />Account saved in this browser. Taking you to your account...</p>}
          <p className="mt-6 text-center text-[10px] leading-5 text-[#a88780]">Secure OTP login will be enabled after the authentication service is connected. No password is requested in this preview.</p>
          <Link href="/" className="mt-4 block text-center text-xs font-semibold text-[#9c4350] hover:text-[#D54F62]">Back to Cake Roven</Link>
        </section>
      </div>
    </main>
  );
}
