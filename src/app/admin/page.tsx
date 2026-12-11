"use client";

import { useMemo, useState } from "react";
import { AdminSidebar, type AdminTab } from "@/components/admin/AdminSidebar";
import { OverviewView } from "@/components/admin/OverviewView";
import { LiveOrdersView } from "@/components/admin/LiveOrdersView";
import { KitchenManagementView } from "@/components/admin/KitchenManagementView";
import { MenuManagerView } from "@/components/admin/MenuManagerView";
import { AnalyticsView } from "@/components/admin/AnalyticsView";
import { CafeSettingsView } from "@/components/admin/CafeSettingsView";
import { AdminModuleWorkspace } from "@/components/admin/AdminModuleWorkspace";
import { AdminOrderAlertsProvider, OrderAlertSettings, useAdminOrderAlerts } from "@/components/admin/AdminOrderAlertsProvider";
import { useOrderStore } from "@/store/order-store";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import { Bell, CalendarDays, Menu, Plus, ShieldAlert, Store, X } from "lucide-react";
import Link from "next/link";

type QuickAction = "add-product" | "change-price" | "mark-stock" | "create-offer" | "cake-enquiry" | "party-booking";

function StudioContent() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const storeAvailable = useDemoSettingsStore((state) => state.storeOpen);
  const setStoreAvailable = useDemoSettingsStore((state) => state.setStoreOpen);
  const [quickAction, setQuickAction] = useState<QuickAction | null>(null);
  const alerts = useAdminOrderAlerts();
  const { orders } = useOrderStore();
  const pendingCount = useMemo(() => orders.filter((order) => order.status === "placed").length, [orders]);

  const handleQuickAction = (action: QuickAction) => {
    if (action === "mark-stock") { setActiveTab("menu"); return; }
    if (action === "cake-enquiry") { setActiveTab("cake-enquiries"); return; }
    if (action === "party-booking") { setActiveTab("party-bookings"); return; }
    setQuickAction(action);
  };

  return (
    <div className="min-h-screen bg-[#fffafb] text-[#492a25] lg:flex">
      <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} collapsed={collapsed} onToggleCollapsed={() => setCollapsed((value) => !value)} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#f1e3e5] bg-white/95 px-3 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1600px] items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin navigation" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#f0e1e2] text-[#783C2D] lg:hidden"><Menu className="h-4 w-4" /></button>
            <div className="min-w-0 flex-1"><p className="text-[9px] font-bold uppercase tracking-[.17em] text-[#D54F62]">Cake Roven · Business Studio</p><h1 className="truncate font-serif text-xl font-semibold sm:text-2xl">{activeTab === "overview" ? "Good day, team" : activeTab === "cake-enquiries" ? "Custom Cake Enquiries" : activeTab === "party-bookings" ? "Party Hall Bookings" : activeTab === "content" ? "Website Content" : activeTab.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}</h1></div>
            <label className="hidden items-center gap-2 rounded-xl border border-[#f0e1e2] px-3 py-2 text-[10px] font-semibold text-[#73564f] sm:flex"><CalendarDays className="h-3.5 w-3.5 text-[#D54F62]" /><span className="sr-only">Dashboard date</span><input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="max-w-[132px] bg-transparent text-[10px] outline-none" /></label>
            <button type="button" onClick={() => setActiveTab("orders")} aria-label={`${pendingCount} sample orders awaiting review`} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#f0e1e2] text-[#783C2D]"><Bell className="h-4 w-4" />{pendingCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#D54F62] px-1 text-[9px] font-bold text-white">{pendingCount}</span>}</button>
            <button type="button" onClick={() => setStoreAvailable(!storeAvailable)} aria-pressed={storeAvailable} title="Controls ordering in this browser demo" className={`hidden min-h-10 items-center gap-2 rounded-xl px-3 text-[10px] font-bold sm:flex ${storeAvailable ? "bg-emerald-50 text-emerald-800" : "bg-[#FFF3F5] text-[#b54b5a]"}`}><Store className="h-3.5 w-3.5" />{storeAvailable ? "Store open" : "Store paused"}</button>
            <div className="hidden h-10 w-10 place-items-center rounded-full bg-[#F0F1CA] text-xs font-bold text-[#6c6434] md:grid" title="Demo workspace profile">CR</div>
          </div>
          <label className="mt-2 flex items-center gap-2 rounded-xl border border-[#f0e1e2] px-3 py-2 text-[10px] font-semibold text-[#73564f] sm:hidden"><CalendarDays className="h-3.5 w-3.5 text-[#D54F62]" /><input aria-label="Dashboard date" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="w-full bg-transparent text-[10px] outline-none" /></label>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-5 p-3 sm:p-6 lg:p-8">
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-3.5 py-3 text-[10px] leading-5 text-[#795d37] sm:px-4">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p><strong className="text-[#533b27]">Prototype workspace · browser data only.</strong> Orders, store availability, menu flags and settings are not server-backed. There is no server sign-in or role enforcement yet; do not enter real customer or business data.</p>
          </div>

          {activeTab === "overview" && <OverviewView selectedDate={selectedDate} onQuickAction={handleQuickAction} onTabChange={setActiveTab} onSimulateOrder={alerts.simulateNewOrder} />}
          {activeTab === "orders" && <LiveOrdersView />}
          {activeTab === "kitchen" && <KitchenManagementView />}
          {activeTab === "menu" && <MenuManagerView />}
          {activeTab === "analytics" && <AnalyticsView />}
          {activeTab === "settings" && <div className="space-y-5"><CafeSettingsView /><OrderAlertSettings /><section className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><h2 className="font-semibold">Security integration point</h2><p className="mt-1 text-xs leading-5 text-[#846b65]">Connect server-side authentication, role checks, database persistence and audit logging before using this dashboard for live operations.</p></section></div>}
          {!(["overview", "orders", "kitchen", "menu", "analytics", "settings"] as AdminTab[]).includes(activeTab) && <AdminModuleWorkspace tab={activeTab} />}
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
  if (process.env.NODE_ENV === "production") return <main className="mx-auto max-w-xl px-5 py-20 text-center"><ShieldAlert className="mx-auto h-10 w-10 text-[#D54F62]" /><h1 className="mt-4 font-serif text-3xl text-[#783C2D]">Admin demo unavailable</h1><p className="mt-3 text-sm leading-6 text-[#806c63]">This browser-only business studio has no server authentication or role protection. Connect those services before enabling staff access in production.</p><Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#D54F62] px-5 text-sm font-semibold text-white">Return to Cake Roven</Link></main>;
  return <AdminOrderAlertsProvider><StudioContent /></AdminOrderAlertsProvider>;
}
