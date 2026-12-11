"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Search, Star, Eye, EyeOff } from "lucide-react";
import mediaData from "@/data/cake-atelier-media.json";

type MediaItem = (typeof mediaData.items)[number];
type Overrides = Record<string, Partial<Pick<MediaItem, "active" | "featured" | "displayOrder">>>;
const STORAGE_KEY = "cake-roven-atelier-media-demo-v1";

function MediaPreview({ item }: { item: MediaItem }) {
  const candidate = item.mediaType === "photo" ? item.thumbnailPath || item.optimizedPath : item.posterPath;
  const src = typeof candidate === "string" && candidate.startsWith("/") ? candidate : null;

  if (!src) {
    return <div className="grid h-full place-items-center px-4 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d9b9a8]">Preview unavailable</div>;
  }

  return <Image src={src} alt={item.alt || item.id} fill sizes="(max-width: 768px) 90vw, 30vw" className="object-contain" />;
}

export function CakeMediaStudio() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "photo" | "video">("all");
  const [overrides, setOverrides] = useState<Overrides>({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setOverrides(JSON.parse(saved) as Overrides); } catch { /* Keep original manifest values. */ }
    setLoaded(true);
  }, []);
  const items = useMemo(() => mediaData.items.map((item) => ({ ...item, ...overrides[item.id] })).filter((item) => (kind === "all" || item.mediaType === kind) && `${item.id} ${item.originalFilename} ${item.collections.join(" ")}`.toLowerCase().includes(query.toLowerCase())).slice(0, 60), [kind, query, overrides]);
  const save = (id: string, update: Overrides[string]) => setOverrides((current) => {
    const next = { ...current, [id]: { ...current[id], ...update } };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Local demo storage may be disabled. */ }
    return next;
  });
  return <div className="space-y-4">
    <header className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D54F62]">Cake Studio · demo controls</p><h2 className="mt-1 font-serif text-2xl font-semibold text-[#492a25]">Cake Gallery Management</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-[#826a63]">Review the supplied photo and video library, feature designs or hide assets from the customer gallery. Changes are saved only in this browser and do not publish.</p><span className="mt-3 inline-flex rounded-full border border-[#f1dadd] bg-[#FFF3F5] px-2.5 py-1 text-[9px] font-semibold text-[#995860]">{loaded ? `${mediaData.items.length} manifest assets · local demo` : "Loading local demo"}</span></header>
    <div className="flex flex-wrap gap-2 rounded-2xl border border-[#f0e1e2] bg-white p-3"><label className="relative min-w-48 flex-1"><span className="sr-only">Search cake assets</span><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a88e87]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search asset ID or file" className="h-9 w-full rounded-lg border border-[#eadbdd] pl-9 pr-3 text-xs outline-none focus:border-[#D54F62]"/></label>{(["all", "photo", "video"] as const).map((value) => <button key={value} type="button" onClick={() => setKind(value)} aria-pressed={kind === value} className={`min-h-9 rounded-full border px-3 text-[10px] font-semibold capitalize ${kind === value ? "border-[#D54F62] bg-[#D54F62] text-white" : "border-[#eadbdd] text-[#745952]"}`}>{value === "all" ? "All media" : `${value}s`}</button>)}</div>
    {items.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-[#f0e1e2] bg-white"><div className="relative aspect-[4/3] bg-[#211b1a]"><MediaPreview item={item} /><span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-1 text-[8px] font-semibold uppercase text-white">{item.mediaType} · {item.id}</span></div><div className="p-3"><p className="truncate text-[9px] text-[#8c746d]" title={item.originalFilename}>{item.originalFilename}</p><div className="mt-3 flex gap-2"><button type="button" aria-pressed={item.featured} onClick={() => save(item.id, { featured: !item.featured })} className={`inline-flex min-h-8 items-center gap-1 rounded-lg border px-2 text-[9px] font-semibold ${item.featured ? "border-[#efd38c] bg-[#fff9e8] text-[#8d6b25]" : "border-[#eadbdd] text-[#765f58]"}`}><Star className="h-3 w-3"/> {item.featured ? "Featured" : "Feature"}</button><button type="button" aria-pressed={item.active} onClick={() => save(item.id, { active: !item.active })} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#eadbdd] px-2 text-[9px] font-semibold text-[#765f58]">{item.active ? <Eye className="h-3 w-3"/> : <EyeOff className="h-3 w-3"/>}{item.active ? "Visible" : "Hidden"}</button></div></div></article>)}</div> : <p className="rounded-2xl border border-dashed border-[#e8cfd2] bg-white p-10 text-center text-xs text-[#8c746d]">No assets match this search.</p>}
    {mediaData.items.length > 60 && <p className="text-center text-[9px] text-[#927a73]">Showing the first 60 matching assets. Search by the manifest ID to narrow the list.</p>}
  </div>;
}
