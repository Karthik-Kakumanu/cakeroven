"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, ImagePlus, Search, Star, Trash2, Video } from "lucide-react";

type MediaItem = { id: string; asset_type: "cake" | "video"; title: string; file_url: string; alt_text?: string; is_visible: boolean; sort_order?: number };

export function CakeMediaStudio() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const token = () => window.localStorage.getItem("cr_adminToken") || "";

  const load = async () => {
    try {
      const response = await fetch("/api/admin/media", { headers: { Authorization: `Bearer ${token()}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load media.");
      setItems(data.items || []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load media.");
    }
  };

  useEffect(() => { void load(); }, []);

  const uploadFiles = async (files: FileList | null, type: "cake" | "video") => {
    if (!files?.length) return;
    setUploading(true); setMessage("");
    const selected = Array.from(files);
    try {
      for (let index = 0; index < selected.length; index += 1) {
        const file = selected[index];
        setProgress(`Uploading ${index + 1} of ${selected.length}: ${file.name}`);
        const form = new FormData(); form.append("file", file);
        const uploadResponse = await fetch("/api/admin/menu/upload", { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: form });
        const uploaded = await uploadResponse.json();
        if (!uploadResponse.ok) throw new Error(uploaded.message || "Cloudinary upload failed.");
        const saveResponse = await fetch("/api/admin/media", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify({ assetType: type, title: file.name, fileUrl: uploaded.url || uploaded.imageUrl || uploaded.videoUrl, altText: file.name }) });
        if (!saveResponse.ok) { const saved = await saveResponse.json(); throw new Error(saved.message || "The database record could not be saved."); }
      }
      await load();
      setMessage(`${selected.length} ${type === "video" ? "video" : "image"}${selected.length === 1 ? "" : "s"} uploaded. All existing media remains available.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to upload media."); }
    finally { setUploading(false); setProgress(""); }
  };

  const update = async (item: MediaItem, visible: boolean) => {
    const response = await fetch("/api/admin/media", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify({ id: item.id, isVisible: visible }) });
    if (response.ok) setItems((current) => current.map((value) => value.id === item.id ? { ...value, is_visible: visible } : value));
  };

  const remove = async (item: MediaItem) => {
    if (!window.confirm(`Remove ${item.title} from the live gallery?`)) return;
    const response = await fetch(`/api/admin/media?id=${encodeURIComponent(item.id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${token()}` } });
    if (response.ok) setItems((current) => current.filter((value) => value.id !== item.id));
  };

  const counts = useMemo(() => ({ images: items.filter((item) => item.asset_type === "cake").length, videos: items.filter((item) => item.asset_type === "video").length }), [items]);
  const filtered = items.filter((item) => `${item.title} ${item.asset_type}`.toLowerCase().includes(query.toLowerCase()));

  return <div className="space-y-4">
    <header className="rounded-2xl border border-[#f0e1e2] bg-white p-5">
      <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D54F62]">Cake Studio · production media</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold">Cake Gallery Management</h2>
      <p className="mt-1 max-w-2xl text-xs leading-5 text-[#826a63]">Upload live gallery images and videos to Cloudinary. The website reads these records immediately.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D54F62] px-4 text-xs font-bold text-white"><ImagePlus className="h-4 w-4" />Upload images ({counts.images})<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={uploading} onChange={(event) => { void uploadFiles(event.target.files, "cake"); event.currentTarget.value = ""; }} /></label>
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D54F62] px-4 text-xs font-bold text-[#9f4755]"><Video className="h-4 w-4" />Upload videos ({counts.videos})<input type="file" accept="video/mp4,video/webm,video/quicktime" multiple className="sr-only" disabled={uploading} onChange={(event) => { void uploadFiles(event.target.files, "video"); event.currentTarget.value = ""; }} /></label>
      </div>
      <p className="mt-3 text-[11px] text-[#8c746d]">Bulk upload supported. There is no application limit; all uploaded media is kept until you remove it. Cloudinary/storage quotas still apply.</p>
      {(progress || message) && <p className="mt-3 text-xs text-[#7d574e]">{progress || message}</p>}
    </header>
    <div className="flex rounded-2xl border border-[#f0e1e2] bg-white p-3"><Search className="mr-2 h-4 w-4 text-[#a88e87]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search production media" className="w-full text-base outline-none sm:text-xs" /></div>
    {filtered.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-[#f0e1e2] bg-white"><div className="aspect-[4/3] bg-[#211b1a]">{item.asset_type === "video" ? <video src={item.file_url} className="h-full w-full object-contain" controls preload="metadata" /> : <img src={item.file_url} alt={item.alt_text || item.title} className="h-full w-full object-contain" loading="lazy" />}</div><div className="p-3"><p className="truncate text-xs font-semibold text-[#60433d]">{item.title}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void update(item, !item.is_visible)} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#eadbdd] px-2 text-[9px] font-semibold">{item.is_visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}{item.is_visible ? "Visible" : "Hidden"}</button><span className="inline-flex items-center gap-1 rounded-lg bg-[#fff9e8] px-2 text-[9px] text-[#8d6b25]"><Star className="h-3 w-3" />{item.asset_type === "video" ? "Video" : "Image"}</span><button type="button" onClick={() => void remove(item)} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#f0cfd3] px-2 text-[9px] font-semibold text-[#b63c51]"><Trash2 className="h-3 w-3" />Remove</button></div></div></article>)}</div> : <p className="rounded-2xl border border-dashed border-[#e8cfd2] bg-white p-10 text-center text-xs text-[#8c746d]">No production media records yet. Upload images or videos above.</p>}
  </div>;
}
