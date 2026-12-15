"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { AdminSidebar, type AdminTab } from "@/components/admin/AdminSidebar";
import { OverviewView } from "@/components/admin/OverviewView";
import { LiveOrdersView } from "@/components/admin/LiveOrdersView";
import { KitchenManagementView } from "@/components/admin/KitchenManagementView";
import { MenuManagerView } from "@/components/admin/MenuManagerView";
import { AnalyticsView } from "@/components/admin/AnalyticsView";
import { AdminModuleWorkspace } from "@/components/admin/AdminModuleWorkspace";
import { AdminOrderAlertsProvider, useAdminOrderAlerts } from "@/components/admin/AdminOrderAlertsProvider";
import { useOrderStore } from "@/store/order-store";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import { Bell, CalendarDays, LogOut, Menu, Plus, ShieldAlert, Store, X } from "lucide-react";
import Link from "next/link";

type QuickAction = "add-product" | "change-price" | "mark-stock" | "create-offer" | "cake-enquiry" | "party-booking";

function AdminAccessGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedToken = window.localStorage.getItem("cr_adminToken") || "";
    if (!savedToken) { setReady(true); return; }
    fetch("/api/admin/session", { headers: { Authorization: `Bearer ${savedToken}` }, cache: "no-store" })
      .then((response) => { if (response.ok) setToken(savedToken); else { window.localStorage.removeItem("cr_adminToken"); window.localStorage.removeItem("cr_adminUsername"); } })
      .catch(() => { window.localStorage.removeItem("cr_adminToken"); window.localStorage.removeItem("cr_adminUsername"); })
      .finally(() => setReady(true));
  }, []);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = (await response.json().catch(() => ({}))) as { token?: string; username?: string; message?: string };
      if (!response.ok || !data.token) throw new Error(data.message || "Invalid admin credentials.");
      window.localStorage.setItem("cr_adminToken", data.token);
      window.localStorage.setItem("cr_adminUsername", data.username || username);
      setToken(data.token);
    } catch (loginError) { setError(loginError instanceof Error ? loginError.message : "Unable to sign in to admin."); }
    finally { setLoading(false); }
  };

  if (!ready) return <main className="grid min-h-screen place-items-center bg-[#fffaf8] text-sm text-[#806c63]">Loading admin sign-in…</main>;
  if (token) return <>{children}</>;

  return <main className="grid min-h-screen place-items-center bg-[#fffaf8] px-4 py-8"><section className="w-full max-w-md rounded-[2rem] border border-[#f0dde0] bg-white p-6 shadow-[0_24px_70px_-42px_rgba(74,39,40,.45)] sm:p-9"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#D54F62]">Cake Roven · secure admin</p><h1 className="mt-2 font-serif text-3xl font-semibold text-[#351c23]">Business Studio sign-in</h1><p className="mt-2 text-sm leading-6 text-[#806c63]">Use the Cake Roven owner credentials configured for this website. CRM credentials are used only for Rewards data.</p><form onSubmit={handleLogin} className="mt-6 space-y-4"><label className="block text-xs font-bold text-[#74554f]">Username<input required value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" className="mt-2 h-12 w-full rounded-xl border border-[#ead9dc] px-3 text-base outline-none focus:border-[#D54F62]" /></label><label className="block text-xs font-bold text-[#74554f]">Password<input required value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" className="mt-2 h-12 w-full rounded-xl border border-[#ead9dc] px-3 text-base outline-none focus:border-[#D54F62]" /></label>{error && <p role="alert" className="rounded-xl border border-[#f1c5cb] bg-[#fff3f5] p-3 text-xs font-semibold text-[#a33f4d]">{error}</p>}<button type="submit" disabled={loading} className="min-h-12 w-full rounded-full bg-[#D54F62] text-sm font-bold text-white disabled:opacity-60">{loading ? "Signing in…" : "Open admin dashboard"}</button></form><Link href="/" className="mt-5 block text-center text-xs font-semibold text-[#9c4350]">Return to Cake Roven</Link></section></main>;
}

function StudioContent() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const storeAvailable = useDemoSettingsStore((state) => state.storeOpen);
  const setStoreAvailable = useDemoSettingsStore((state) => state.setStoreOpen);
  const manualStoreOverride = useDemoSettingsStore((state) => state.manualOverride);
  const clearStoreOverride = useDemoSettingsStore((state) => state.clearStoreOverride);
  const [quickAction, setQuickAction] = useState<QuickAction | null>(null);
  const alerts = useAdminOrderAlerts();
  const { orders } = useOrderStore();
  const pendingCount = useMemo(() => orders.filter((order) => order.status === "placed").length, [orders]);
  const [liveOrderCount, setLiveOrderCount] = useState(0);
  useEffect(() => {
    const token = window.localStorage.getItem("cr_adminToken") || "";
    if (!token) return;
    const loadLiveCount = async () => {
      try {
        const response = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json() as { orders?: Array<{ status?: string }> };
        const count = (data.orders || []).filter((order) => !["delivered", "completed", "rejected", "cancelled"].includes(String(order.status))).length;
        setLiveOrderCount(count);
      } catch {
        // The page remains usable if the badge refresh is temporarily unavailable.
      }
    };
    void loadLiveCount();
    const timer = window.setInterval(() => void loadLiveCount(), 10000);
    return () => window.clearInterval(timer);
  }, []);
  const signOut = () => { window.localStorage.removeItem("cr_adminToken"); window.localStorage.removeItem("cr_adminUsername"); window.location.reload(); };

  const handleQuickAction = (action: QuickAction) => {
    if (action === "mark-stock") { setActiveTab("menu"); return; }
    if (action === "cake-enquiry") { setActiveTab("cake-enquiries"); return; }
    if (action === "party-booking") { setActiveTab("party-bookings"); return; }
    setQuickAction(action);
  };

  return (
    <div className="min-h-screen bg-[#f7f2ef] text-[#492a25] lg:flex">
      <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} collapsed={collapsed} onToggleCollapsed={() => setCollapsed((value) => !value)} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} liveOrderCount={liveOrderCount} />
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#eadfd9] bg-[#fffdfb]/95 px-3 py-3 shadow-[0_8px_28px_-24px_rgba(65,35,28,.5)] backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1600px] items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin navigation" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#f0e1e2] text-[#783C2D] lg:hidden"><Menu className="h-4 w-4" /></button>
            <div className="min-w-0 flex-1"><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#b37a39]">Cake Roven · Owner console</p><h1 className="truncate font-serif text-xl font-semibold tracking-tight text-[#38201d] sm:text-2xl">{activeTab === "overview" ? "Good day, team" : activeTab === "cake-enquiries" ? "Custom Cake Enquiries" : activeTab === "party-bookings" ? "Party Hall Bookings" : activeTab.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}</h1></div>
            <label className="hidden items-center gap-2 rounded-xl border border-[#f0e1e2] px-3 py-2 text-[10px] font-semibold text-[#73564f] sm:flex"><CalendarDays className="h-3.5 w-3.5 text-[#D54F62]" /><span className="sr-only">Dashboard date</span><input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="max-w-[132px] bg-transparent text-[10px] outline-none" /></label>
            <button type="button" onClick={() => setActiveTab("orders")} aria-label={`${pendingCount} sample orders awaiting review`} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#f0e1e2] text-[#783C2D]"><Bell className="h-4 w-4" />{pendingCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#D54F62] px-1 text-[9px] font-bold text-white">{pendingCount}</span>}</button>
            <div className="hidden items-center gap-2 rounded-full border border-[#f0e1e2] bg-white/80 p-1 sm:flex">
              <button type="button" onClick={() => setStoreAvailable(!storeAvailable)} aria-pressed={storeAvailable} title="Manual override. Automatic hours are 10:00 AM–11:00 PM." className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-[10px] font-bold transition-colors ${storeAvailable ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-[#f1c9cf] bg-[#fff1f3] text-[#b54b5a]"}`}><Store className="h-3.5 w-3.5" />{storeAvailable ? "Store open" : "Store closed"}</button>
              {manualStoreOverride && <button type="button" onClick={clearStoreOverride} className="inline-flex min-h-9 items-center rounded-full px-3 text-[10px] font-semibold text-[#9c4f59] transition-colors hover:bg-[#fff1f3] hover:text-[#783C2D]" title="Return to automatic India time hours, 10:00 AM–11:00 PM">Resume 10 AM–11 PM</button>}
            </div>
            <div className="hidden h-10 w-10 place-items-center rounded-full bg-[#f0dfb1] text-xs font-bold text-[#755823] shadow-inner md:grid" title="Owner profile">CR</div>
            <button type="button" onClick={signOut} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#ead3d6] px-2.5 text-[10px] font-bold text-[#783C2D] sm:px-3" title="Sign out securely"><LogOut className="h-3.5 w-3.5" /><span className="hidden sm:inline">Sign out</span></button>
          </div>
          <label className="mt-2 flex items-center gap-2 rounded-xl border border-[#f0e1e2] px-3 py-2 text-[10px] font-semibold text-[#73564f] sm:hidden"><CalendarDays className="h-3.5 w-3.5 text-[#D54F62]" /><input aria-label="Dashboard date" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="w-full bg-transparent text-[10px] outline-none" /></label>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-5 p-3 sm:p-6 lg:p-8">
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#e9d4a1] bg-[#fff9e9] px-3.5 py-3 text-[10px] leading-5 text-[#795d37] shadow-[0_10px_30px_-26px_rgba(142,104,32,.65)] sm:px-4">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p><strong className="text-[#533b27]">Production workspace · database connected.</strong> Orders, menu, store hours and delivery operations are managed from this console.</p>
          </div>

          {activeTab === "overview" && <OverviewView selectedDate={selectedDate} onQuickAction={handleQuickAction} onTabChange={setActiveTab} onSimulateOrder={alerts.simulateNewOrder} />}
          {activeTab === "orders" && <LiveOrdersView />}
          {activeTab === "kitchen" && <KitchenManagementView />}
          {activeTab === "menu" && <MenuManagerView />}
          {activeTab === "analytics" && <AnalyticsView />}
          {!(["overview", "orders", "kitchen", "menu", "analytics"] as AdminTab[]).includes(activeTab) && <AdminModuleWorkspace tab={activeTab} />}
        </div>
      </main>

      {quickAction && <QuickActionDialog action={quickAction} onClose={() => setQuickAction(null)} onOpenMenu={() => { setQuickAction(null); setActiveTab("menu"); }} />}
    </div>
  );
}

function QuickActionDialog({ action, onClose, onOpenMenu }: { action: QuickAction; onClose: () => void; onOpenMenu: () => void }) {
  const [saved, setSaved] = useState(false);
  const title = action === "add-product" ? "Add product draft" : action === "change-price" ? "Change price draft" : "Create offer draft";
  return <div className="fixed inset-0 z-[120] grid place-items-center bg-[#301c1c]/45 p-3 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="quick-dialog-title" className="w-full max-w-md rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#D54F62]">Session-only preview</p><h2 id="quick-dialog-title" className="mt-1 font-serif text-2xl">{title}</h2></div><button type="button" onClick={onClose} aria-label="Close dialog" className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button></div><p className="mt-2 text-xs leading-5 text-[#846b65]">This draft is not saved or published. Connect the secure admin API and database to enable real catalog or promotion changes.</p><div className="mt-4 space-y-3">{action !== "create-offer" && <label className="block text-[10px] font-semibold text-[#73564f]">{action === "add-product" ? "Product name" : "Choose catalog item"}<input className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs outline-none focus:border-[#D54F62]" placeholder={action === "add-product" ? "e.g. Strawberry cloud cake" : "Search item name"} /></label>}{action !== "add-product" && <label className="block text-[10px] font-semibold text-[#73564f]">{action === "create-offer" ? "Offer title" : "New price (₹)"}<input type={action === "change-price" ? "number" : "text"} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs outline-none focus:border-[#D54F62]" placeholder={action === "create-offer" ? "e.g. Weekend celebration" : "0"} /></label>}{action === "add-product" && <label className="block text-[10px] font-semibold text-[#73564f]">Price (₹)<input type="number" className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs outline-none focus:border-[#D54F62]" placeholder="0" /></label>}</div>{saved && <p role="status" className="mt-3 rounded-lg bg-[#FFF3F5] px-3 py-2 text-[10px] text-[#8e4650]">Preview noted for this session only; nothing was persisted.</p>}<div className="mt-5 flex flex-wrap justify-end gap-2"><button type="button" onClick={onOpenMenu} className="min-h-10 rounded-full border border-[#ead3d6] px-4 text-[10px] font-semibold text-[#783C2D]">Open menu manager</button><button type="button" onClick={() => setSaved(true)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#D54F62] px-4 text-[10px] font-bold text-white"><Plus className="h-3.5 w-3.5" />Save local draft</button></div></section></div>;
}

export default function AdminPage() {
  return <AdminAccessGate><AdminOrderAlertsProvider><StudioContent /></AdminOrderAlertsProvider></AdminAccessGate>;
}
