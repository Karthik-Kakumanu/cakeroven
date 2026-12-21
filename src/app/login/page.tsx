"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronRight, LockKeyhole, MessageCircle, Smartphone, UserRound } from "lucide-react";
import { useUserStore } from "@/store/user-store";

type AuthMode = "signin" | "signup";
type AuthStep = "details" | "otp";

const cleanPhone = (value: string) => value.replace(/\D/g, "").slice(0, 10);

export default function CustomerLoginPage() {
  const router = useRouter();
  const signIn = useUserStore((state) => state.signIn);
  const setLoyaltyCard = useUserStore((state) => state.setLoyaltyCard);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [step, setStep] = useState<AuthStep>("details");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accountAction, setAccountAction] = useState<"create-account" | "sign-in" | "">("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "signup") setMode("signup");
  }, []);

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode); setStep("details"); setOtp(""); setDob(""); setError(""); setNotice(""); setAccountAction("");
  };

  const handleSendOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phone.length !== 10 || (mode === "signup" && (name.trim().length < 2 || !dob))) {
      setError(mode === "signup" ? "Enter your name, date of birth and a valid 10-digit mobile number." : "Enter a valid 10-digit mobile number."); return;
    }
    setError(""); setNotice(""); setAccountAction(""); setLoading(true);
    abortRef.current?.abort();
    const controller = new AbortController(); abortRef.current = controller;
    try {
      const response = await fetch("/api/auth/request-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, name: name.trim(), purpose: mode === "signup" ? "signup" : "login" }), signal: controller.signal });
      const data = (await response.json().catch(() => ({}))) as { message?: string; action?: "create-account" | "sign-in" };
      if (!response.ok) { setAccountAction(data.action || ""); throw new Error(data.message || "WhatsApp OTP is not connected yet."); }
      setStep("otp"); setNotice("A 6-digit code was sent to your WhatsApp number.");
    } catch (requestError) {
      if (requestError instanceof Error && requestError.name === "AbortError") return;
      setError(requestError instanceof Error ? requestError.message : "Unable to send the OTP right now.");
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (otp.length !== 6) { setError("Enter the 6-digit code sent to your WhatsApp."); return; }
    setError(""); setLoading(true);
    try {
      const response = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, otp, name: name.trim(), dob, purpose: mode }) });
      const data = (await response.json().catch(() => ({}))) as { message?: string; customer?: { name?: string; phone?: string; email?: string; dob?: string }; card?: { name: string; phone: string; memberCode: string; currentStamps: number; totalRewards: number } };
      if (!response.ok) throw new Error(data.message || "That OTP is incorrect or expired.");
      if (data.card) setLoyaltyCard(data.card);
      signIn({ name: data.customer?.name || data.card?.name || name.trim() || "Cake Roven customer", phone: data.customer?.phone || `+91 ${phone}`, email: data.customer?.email || "", dob: data.customer?.dob || dob });
      router.push("/profile");
    } catch (verifyError) { setError(verifyError instanceof Error ? verifyError.message : "Unable to verify the OTP right now."); }
    finally { setLoading(false); }
  };

  const fieldClass = "h-12 w-full rounded-xl border border-[#ead9dc] px-3 text-base font-normal outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15";

  return (
    <main className="min-h-[calc(100svh-112px)] bg-[#fffaf8] px-4 py-6 text-[#351c23] sm:px-6 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-[#f0dde0] bg-white shadow-[0_24px_70px_-42px_rgba(74,39,40,.45)] lg:grid-cols-[.82fr_1.18fr]">
        <section className="relative hidden overflow-hidden bg-[#351c23] px-6 py-8 text-[#fff9f5] sm:block sm:px-10 sm:py-12 lg:min-h-[620px]">
          <div aria-hidden="true" className="absolute -right-24 -top-20 h-72 w-72 rounded-full border border-[#e6b7b5]/25" />
          <div aria-hidden="true" className="absolute -bottom-28 -left-28 h-72 w-72 rounded-full bg-[#c94d61]/15 blur-2xl" />
          <p className="relative text-[10px] font-bold uppercase tracking-[.22em] text-[#eccdc6]">Cake Roven account</p>
          <h1 className="relative mt-4 max-w-sm font-serif text-4xl font-semibold leading-[1.08] sm:text-5xl">Your sweetest orders, all in one place.</h1>
          <p className="relative mt-5 max-w-sm text-sm leading-7 text-[#eadbd5]">Sign in to save addresses, follow orders, collect rewards, and keep your favourite cakes close.</p>
          <div className="relative mt-8 space-y-3 text-sm text-[#f7e9e4]">{["Faster checkout with saved details", "Rewards and stamps in one place", "Order history and support access"].map((item) => <p key={item} className="flex items-center gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10"><Check className="h-3.5 w-3.5 text-[#f4c6c4]" /></span>{item}</p>)}</div>
          <div className="relative mt-10 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-3 text-[11px] leading-5 text-[#e5cbc4]"><MessageCircle className="h-4 w-4 shrink-0 text-[#f4c6c4]" />We’ll send your one-time code on WhatsApp. No password to remember.</div>
        </section>

        <section className="px-5 py-7 sm:px-10 sm:py-12">
          <div className="flex rounded-2xl bg-[#fff4f5] p-1" role="tablist" aria-label="Account access">{(["signin", "signup"] as AuthMode[]).map((item) => <button key={item} type="button" role="tab" aria-selected={mode === item} onClick={() => changeMode(item)} className={`min-h-11 flex-1 rounded-xl text-sm font-bold transition ${mode === item ? "bg-white text-[#783C2D] shadow-sm" : "text-[#a88780] hover:text-[#783C2D]"}`}>{item === "signin" ? "Sign in" : "Create account"}</button>)}</div>
          <div className="mt-7 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#b18b83]" aria-label="Sign in progress"><span className={`grid h-7 w-7 place-items-center rounded-full ${step === "details" ? "bg-[#D54F62] text-white" : "bg-[#f7dce0] text-[#9d4554]"}`}>{step === "details" ? "1" : <Check className="h-4 w-4" />}</span><span className={step === "details" ? "text-[#783C2D]" : ""}>Details</span><span className="h-px w-8 bg-[#ecd7d9]" /><span className={`grid h-7 w-7 place-items-center rounded-full ${step === "otp" ? "bg-[#D54F62] text-white" : "bg-[#f4ebeb] text-[#b18b83]"}`}>2</span><span className={step === "otp" ? "text-[#783C2D]" : ""}>Verify</span></div>

          {step === "details" ? <>
            <div className="mt-6"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D54F62]">{mode === "signin" ? "Welcome back" : "Join the sweet club"}</p><h2 className="mt-2 font-serif text-3xl font-semibold text-[#351c23]">{mode === "signin" ? "Sign in with WhatsApp" : "Create your account"}</h2><p className="mt-2 text-sm leading-6 text-[#806c63]">{mode === "signin" ? "Enter your mobile number and we’ll send a secure one-time code." : "Tell us your name and mobile number to get started."}</p></div>
            <form onSubmit={handleSendOtp} className="mt-7 space-y-4">
              {mode === "signup" && <label className="block text-xs font-bold text-[#74554f]">Full name<div className="relative mt-2"><UserRound className="absolute left-3 top-3.5 h-4 w-4 text-[#bd9da0]" /><input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className={`${fieldClass} pl-10`} placeholder="Your name" /></div></label>}
              {mode === "signup" && <label className="block text-xs font-bold text-[#74554f]">Date of birth<input required type="date" value={dob} onChange={(event) => setDob(event.target.value)} autoComplete="bday" max={new Date().toISOString().slice(0, 10)} className={`${fieldClass} mt-2`} /></label>}
              <label className="block text-xs font-bold text-[#74554f]">Mobile number<div className="mt-2 flex gap-2"><span className="inline-flex h-12 items-center rounded-xl border border-[#ead9dc] bg-[#fffdfc] px-3 text-sm font-semibold">+91</span><div className="relative min-w-0 flex-1"><Smartphone className="absolute left-3 top-3.5 h-4 w-4 text-[#bd9da0]" /><input required value={phone} onChange={(event) => setPhone(cleanPhone(event.target.value))} type="tel" inputMode="numeric" autoComplete="tel-national" minLength={10} maxLength={10} className={`${fieldClass} pl-10`} placeholder="10-digit number" /></div></div></label>
              {error && <div role="alert" className="space-y-2 rounded-xl border border-[#f1c5cb] bg-[#fff3f5] p-3 text-xs font-semibold leading-5 text-[#a33f4d]"><p>{error}</p>{accountAction === "create-account" && mode === "signin" && <button type="button" onClick={() => changeMode("signup")} className="min-h-10 rounded-lg border border-[#d98a96] bg-white px-3 text-[#783C2D]">Create account</button>}{accountAction === "sign-in" && mode === "signup" && <button type="button" onClick={() => changeMode("signin")} className="min-h-10 rounded-lg border border-[#d98a96] bg-white px-3 text-[#783C2D]">Go to sign in</button>}</div>}
              <button type="submit" disabled={loading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-bold text-white transition hover:bg-[#c8475a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60">{loading ? "Sending code…" : "Send WhatsApp OTP"}<ArrowRight className="h-4 w-4" /></button>
            </form>
          </> : <>
            <div className="mt-6"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D54F62]">Almost there</p><h2 className="mt-2 font-serif text-3xl font-semibold text-[#351c23]">Verify your number</h2><p className="mt-2 text-sm leading-6 text-[#806c63]">Enter the 6-digit code sent to <strong className="text-[#563a35]">+91 {phone}</strong>.</p></div>
            <form onSubmit={handleVerifyOtp} className="mt-7 space-y-4"><label className="block text-xs font-bold text-[#74554f]">WhatsApp verification code<input required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} type="tel" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="mt-2 h-14 w-full rounded-xl border border-[#ead9dc] px-4 text-center text-2xl font-bold tracking-[.45em] text-[#783C2D] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15" placeholder="• • • • • •" /></label>{error && <p role="alert" className="rounded-xl border border-[#f1c5cb] bg-[#fff3f5] p-3 text-xs font-semibold leading-5 text-[#a33f4d]">{error}</p>}{notice && <p role="status" className="flex items-center gap-2 rounded-xl bg-[#eef8ef] p-3 text-xs font-semibold leading-5 text-[#557b5a]"><Check className="h-4 w-4 shrink-0" />{notice}</p>}<button type="submit" disabled={loading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-bold text-white transition hover:bg-[#c8475a] disabled:cursor-wait disabled:opacity-60">{loading ? "Verifying…" : "Verify and continue"}<ChevronRight className="h-4 w-4" /></button><button type="button" onClick={() => { setStep("details"); setOtp(""); setError(""); setNotice(""); }} className="mx-auto flex min-h-11 items-center gap-2 text-xs font-bold text-[#9c4350] hover:text-[#D54F62]"><ArrowLeft className="h-4 w-4" />Change number</button></form>
          </>}
          <p className="mt-7 flex items-center justify-center gap-1.5 text-center text-[10px] leading-5 text-[#a88780]"><LockKeyhole className="h-3.5 w-3.5" />Your account stays signed in on this device.</p><Link href="/" className="mt-4 block text-center text-xs font-semibold text-[#9c4350] hover:text-[#D54F62]">Back to Cake Roven</Link>
        </section>
      </div>
    </main>
  );
}
