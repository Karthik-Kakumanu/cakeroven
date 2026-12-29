"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  Camera,
  ChevronRight,
  Expand,
  LayoutGrid,
  Maximize2,
  Rows3,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { FoodCard } from "@/components/common/FoodCard";
import { CUSTOMER_REVIEWS, GOOGLE_MAPS_SEARCH_URL } from "@/data/reviews";
import { useMenuCatalog } from "@/store/menu-override-store";
import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";
import type { CartItem, MenuItem } from "@/types/cafe";
import {
  allPhotos,
  allVideos,
  AutoVideo,
  CakeLookbook,
  CakeReelsViewer,
  DESIGN_FILTERS,
  OCCASION_FILTERS,
  Reviews,
  SIGNATURE_COLLECTIONS,
  type Media,
  type ViewerState,
} from "./CakeAtelierExperience";
import {
  BOUTIQUE_CAKES,
  OCCASION_SHOWCASE_ITEMS,
  type BoutiqueCakeProduct,
  type CakeCategorySlug,
  type CakeWeightValue,
} from "./cake-boutique-data";
import { CakeBoutiqueHero } from "./CakeBoutiqueHero";
import { CakeBoutiqueCard } from "./CakeBoutiqueCard";
import { CustomCakeConciergeBand } from "./SignatureCakeShowcase";

import { CakeQuickViewModal } from "./CakeQuickViewModal";

const FoodDetailModal = dynamic(
  () => import("@/components/modal/FoodDetailModal").then((mod) => mod.FoodDetailModal),
  { ssr: false }
);

const boutiqueStyles = `
.boutique-kicker{font-size:.625rem;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:#9B6529}
.boutique-heading{margin-top:.35rem;font-family:var(--font-playfair,Georgia,serif);font-size:clamp(1.7rem,3.2vw,2.65rem);font-weight:500;line-height:1.1;color:#23130E}
.studio-kicker{font-size:.625rem;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:#9B6529}
.studio-heading{margin-top:.35rem;font-family:var(--font-playfair,Georgia,serif);font-size:clamp(1.7rem,3.2vw,2.65rem);font-weight:500;line-height:1.1;color:#23130E}
.viewer-button{display:inline-flex;min-height:2.5rem;align-items:center;justify-content:center;gap:.4rem;border:1px solid rgba(255,255,255,.25);border-radius:9999px;padding:.5rem .8rem;color:white;font-size:.65rem;transition:background .2s}
.viewer-button:hover{background:rgba(255,255,255,.12)}
`;

const SIMPLE_CAKE_TABS: { id: CakeCategorySlug; label: string }[] = [
  { id: "all", label: "All Cakes" },
  { id: "chocolate", label: "Chocolate Cakes" },
  { id: "classic", label: "Classic Cakes (From ₹600)" },
  { id: "fruit", label: "Fruit Cakes" },
  { id: "fusion", label: "Rasmalai & Nut Cakes" },
  { id: "pastries-jars", label: "Pastries & Desserts" },
];

const INITIAL_CAKES_VISIBLE = 12;

export function CakeWorldExperience() {
  // Catalog filtering state
  const [selectedCategory, setSelectedCategory] = useState<CakeCategorySlug>("all");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogLimit, setCatalogLimit] = useState(INITIAL_CAKES_VISIBLE);

  // Quick-view / customizer modal state for whole cakes
  const [quickViewCake, setQuickViewCake] = useState<BoutiqueCakeProduct | null>(null);
  const [quickViewWeight, setQuickViewWeight] = useState<CakeWeightValue>(1);

  // Pastries & Dessert Jars FoodDetailModal state (live menu catalog integration)
  const [pastryModalItem, setPastryModalItem] = useState<MenuItem | null>(null);
  const [pastryModalCartItem, setPastryModalCartItem] = useState<CartItem | null>(null);

  // Real Photography Design Wall & Film Archive state
  const [filterMode, setFilterMode] = useState<"occasion" | "design">("occasion");
  const [galleryCategory, setGalleryCategory] = useState("all");
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null);
  const [wallView, setWallView] = useState<"masonry" | "spotlight">("masonry");
  const [viewer, setViewer] = useState<ViewerState>(null);
  const [productionPhotos, setProductionPhotos] = useState<Media[]>([]);
  const [productionVideos, setProductionVideos] = useState<Media[]>([]);

  const originRef = useRef<HTMLElement | null>(null);
  const fullCatalog = useMenuCatalog();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/media", { signal: controller.signal, cache: "no-store" })
      .then((response) => response.ok ? response.json() : { items: [] })
      .then((data: { items?: Array<{ id: string; asset_type: string; title: string; file_url: string; alt_text?: string }> }) => {
        const records = data.items ?? [];
        setProductionPhotos(records.filter((item) => item.asset_type === "cake").map((item) => ({ id: `production-${item.id}`, mediaType: "photo", active: true, publicVisible: true, optimizedPath: item.file_url, sourcePath: item.file_url, alt: item.alt_text || item.title, width: 1200, height: 1200, displayOrder: 0, occasionTags: [], designTags: [], collectionIds: [] })) as Media[]);
        setProductionVideos(records.filter((item) => item.asset_type === "video").map((item) => ({ id: `production-${item.id}`, mediaType: "video", active: true, optimizedPath: item.file_url, sourcePath: item.file_url, alt: item.alt_text || item.title, title: item.title, displayOrder: 0 })) as Media[]);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const pastryAndDessertItems = useMemo(
    () =>
      fullCatalog.filter(
        (item) => item.categoryId === "pastries" || item.categoryId === "desserts"
      ),
    [fullCatalog]
  );

  const managedCakeItems = useMemo(() => fullCatalog.filter((item) => item.categoryId === "cakes"), [fullCatalog]);
  const cakeCatalog = useMemo<BoutiqueCakeProduct[]>(() => {
    if (!managedCakeItems.length) return BOUTIQUE_CAKES;
    return managedCakeItems.map((item) => {
      const originalCake = BOUTIQUE_CAKES.find((cake) => cake.id === item.id);
      const sizeGroup = item.customizationGroups?.find((group) => /size|weight/i.test(group.name));
      const managedSizeOptions = sizeGroup?.options.map((option, index) => ({ id: option.id, weightKg: (option.name.includes("½") ? 0.5 : Number((option.name.match(/[0-9]+(?:\.[0-9]+)?/)?.[0]) || index + 1) || 1) as CakeWeightValue, label: option.name, guests: "", price: option.price })) || [];
      return { id: item.id, slug: item.slug, name: item.name.replace(/\s+cake$/i, ""), tier: originalCake?.tier || "classic", halfPrice: managedSizeOptions.find((option) => option.weightKg === 0.5)?.price ?? originalCake?.halfPrice ?? null, fullPrice: managedSizeOptions.find((option) => option.weightKg === 1)?.price ?? item.price, summary: item.description || originalCake?.summary || "Freshly finished Cake Roven celebration cake.", tastingNotes: originalCake?.tastingNotes || "Managed live cake menu", image: item.image || originalCake?.image || "/images/products/temporary-placeholder.svg", imageWidth: 900, imageHeight: 1200, imageAlt: `${item.name} at Cake Roven`, categories: originalCake?.categories || ["classic", "all"], menuItem: item, managedSizeOptions, isAvailable: item.isAvailable !== false } as BoutiqueCakeProduct;
    });
  }, [managedCakeItems]);

  const filteredWholeCakes = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();
    return cakeCatalog.filter((cake) => {
      if (selectedCategory !== "all" && selectedCategory !== "pastries-jars") {
        if (!cake.categories.includes(selectedCategory)) return false;
      }
      if (!query) return true;
      return (
        cake.name.toLowerCase().includes(query) ||
        cake.summary.toLowerCase().includes(query) ||
        cake.tastingNotes.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, catalogSearch, cakeCatalog]);

  const filteredPastries = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();
    if (!query) return pastryAndDessertItems;
    return pastryAndDessertItems.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
    );
  }, [pastryAndDessertItems, catalogSearch]);

  useEffect(() => {
    setCatalogLimit(INITIAL_CAKES_VISIBLE);
  }, [selectedCategory, catalogSearch]);

  // Gallery filtering
  const galleryPhotos = useMemo(() => {
    const merged = [...allPhotos, ...productionPhotos];
    return Array.from(new Map(merged.map((photo) => [photo.id, photo])).values());
  }, [productionPhotos]);
  const galleryVideos = useMemo(() => productionVideos.length ? productionVideos : allVideos, [productionVideos]);
  const filteredPhotos = useMemo(() => {
    if (collectionFilter) {
      return galleryPhotos.filter((photo) => photo.collectionIds?.includes(collectionFilter));
    }
    if (galleryCategory === "all") return galleryPhotos;
    return galleryPhotos.filter((photo) => {
      const tags = filterMode === "occasion" ? photo.occasionTags : photo.designTags;
      return !tags?.length || tags.includes(galleryCategory);
    });
  }, [galleryCategory, collectionFilter, filterMode, galleryPhotos]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const designId = params.get("design");
    const reelId = params.get("reel");
    if (designId) {
      const index = allPhotos.findIndex((photo) => photo.id === designId);
      if (index >= 0) setViewer({ type: "photo", index });
    } else if (reelId) {
      const index = allVideos.findIndex((video) => video.id === reelId);
      if (index >= 0) setViewer({ type: "video", index });
    }
  }, []);

  const handleOpenQuickView = useCallback(
    (cake: BoutiqueCakeProduct, weight?: CakeWeightValue) => {
      setQuickViewCake(cake);
      setQuickViewWeight(weight ?? (cake.halfPrice != null ? 0.5 : 1));
    },
    []
  );

  const handleOpenPastryDetails = useCallback((item: MenuItem, cartItem?: CartItem) => {
    setPastryModalItem(item);
    setPastryModalCartItem(cartItem ?? null);
  }, []);

  const openPhotoInLightbox = (photoId: string, origin?: HTMLElement | null) => {
    originRef.current =
      origin ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const index = filteredPhotos.findIndex((p) => p.id === photoId);
    if (index >= 0) {
      setViewer({ type: "photo", index });
      return;
    }
    setCollectionFilter(null);
    setGalleryCategory("all");
    const allIdx = galleryPhotos.findIndex((p) => p.id === photoId);
    if (allIdx >= 0) setViewer({ type: "photo", index: allIdx });
  };

  const closeViewer = () => {
    setViewer(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("design");
    url.searchParams.delete("reel");
    window.history.replaceState(window.history.state, "", url.toString());
    requestAnimationFrame(() => originRef.current?.focus({ preventScroll: true }));
  };

  const selectOccasionGallery = (occasionId: string) => {
    setFilterMode("occasion");
    setCollectionFilter(null);
    setGalleryCategory(occasionId);
    window.setTimeout(
      () => document.getElementById("cake-wall")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      0
    );
  };

  const selectCollectionGallery = (collectionId: string) => {
    setFilterMode("design");
    setCollectionFilter(collectionId);
    setGalleryCategory("all");
    window.setTimeout(
      () => document.getElementById("cake-wall")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      0
    );
  };

  const handleCategorySelect = (categorySlug: CakeCategorySlug) => {
    setSelectedCategory(categorySlug);
  };

  const visibleWholeCakes = filteredWholeCakes.slice(0, catalogLimit);
  const currentFilters = filterMode === "occasion" ? OCCASION_FILTERS : DESIGN_FILTERS;
  const selectedCollection = SIGNATURE_COLLECTIONS.find((item) => item.id === collectionFilter);
  const visiblePhotos = filteredPhotos;
  const reviewCount = CUSTOMER_REVIEWS.filter(
    (review) =>
      review.categories.includes("Custom Cakes") || /\bcake(s)?\b/i.test(review.reviewText)
  ).length;

  return (
    <div className="-mt-2 overflow-x-clip bg-[#FCF8F3] text-[#23130E]">
      <style>{boutiqueStyles}</style>

      {/* 01. CINEMATIC EDITORIAL HERO (Zero Image Scrolling or Vertical Bobbing) */}
      <CakeBoutiqueHero
        photoCount={allPhotos.length}
        videoCount={allVideos.length}
        onSelectCake={handleOpenQuickView}
        onWatchFilms={() => setViewer({ type: "video", index: 0 })}
      />

      {/* 02. COMPLETE SHOPPABLE CAKE COLLECTION */}
      <section
        id="cake-catalog"
        aria-labelledby="cake-catalog-heading"
        className="scroll-mt-24 py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="boutique-kicker">Freshly Baked Every Day</p>
              <h2 id="cake-catalog-heading" className="boutique-heading">
                {selectedCategory === "pastries-jars"
                  ? "Pastries & Single-Serve Desserts"
                  : "Order Fresh Cakes Online"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#6E5349]">
                {selectedCategory === "pastries-jars"
                  ? "Fresh slices, brownies, cupcakes, and dessert jars ready for quick Guntur delivery."
                  : "Pick any flavour below, choose your weight from ½ kg to 5 kg, switch to Eggless (+₹200/kg) if needed, or contact us for custom designs."}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:w-72 sm:shrink-0">
              <label htmlFor="cake-flavor-search" className="sr-only">
                Search cake flavours
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D6E63]"
                />
                <input
                  id="cake-flavor-search"
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search flavour (e.g. Chocolate, Rasmalai)..."
                  className="h-11 w-full rounded-full border border-[#e3d2c5] bg-white pl-10 pr-4 text-base sm:text-xs text-[#23130E] outline-none transition focus:border-[#C84359] focus:ring-2 focus:ring-[#C84359]/15"
                />
              </div>
            </div>
          </div>

          {/* Plain, Understandable Quick Flavour Filter Strip */}
          <div
            role="tablist"
            aria-label="Cake flavour groups"
            className="no-scrollbar mb-7 flex items-center gap-2 overflow-x-auto pb-1"
          >
            {SIMPLE_CAKE_TABS.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategorySelect(tab.id)}
                  className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                    active
                      ? "border-[#23130E] bg-[#23130E] text-white"
                      : "border-[#e6d7cc] bg-white text-[#53352C] hover:border-[#C69852]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {selectedCategory === "pastries-jars" ? (
            filteredPastries.length > 0 ? (
              <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {filteredPastries.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    onOpenDetails={handleOpenPastryDetails}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#e4d4c8] bg-white p-10 text-center text-sm text-[#7A5E52]">
                No pastries or jars matched &ldquo;{catalogSearch}&rdquo;. Try clearing your search.
              </div>
            )
          ) : filteredWholeCakes.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {visibleWholeCakes.map((cake, index) => (
                  <CakeBoutiqueCard
                    key={cake.id}
                    cake={cake}
                    onQuickView={(c, w) => handleOpenQuickView(c, w === "half" ? 0.5 : 1)}
                    eager={index < 8}
                  />
                ))}
              </div>

              {catalogLimit < filteredWholeCakes.length && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setCatalogLimit(filteredWholeCakes.length)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#C69852] bg-white px-7 text-xs font-bold uppercase tracking-[0.14em] text-[#23130E] transition-colors hover:bg-[#FAF2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
                  >
                    Reveal All {filteredWholeCakes.length} Cake Flavours
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-[#6C4B3F]">
                <span className="rounded-full border border-[#e6d7cc] bg-white px-3.5 py-1.5">
                  Available weights: ½ kg to 5 kg
                </span>
                <span className="rounded-full border border-[#e6d7cc] bg-white px-3.5 py-1.5">
                  100% Eggless option: +₹200/kg
                </span>
                <a
                  href="#custom-studio"
                  className="rounded-full border border-[#C69852] bg-[#FAF4ED] px-3.5 py-1.5 font-bold text-[#783C2D] hover:bg-white"
                >
                  Custom Cake Design (2 kg+)? Contact Us →
                </a>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#e4d4c8] bg-white p-10 text-center">
              <p className="text-sm text-[#6D5146]">
                No cakes matched &ldquo;{catalogSearch}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCatalogSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-3 rounded-full bg-[#23130E] px-5 py-2 text-xs font-semibold text-white"
              >
                Show All Cakes
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 03. SHOP BY OCCASION */}
      <section
        id="occasions"
        aria-labelledby="occasions-heading"
        className="deferred-section scroll-mt-24 bg-[#FAF4ED] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="boutique-kicker">Celebrations &amp; Moments</p>
              <h2 id="occasions-heading" className="boutique-heading">
                Shop by Occasion
              </h2>
            </div>
            <p className="max-w-md text-xs leading-5 text-[#71554A] sm:text-sm">
              Select a milestone to browse curated real celebration designs crafted in our kitchen.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {OCCASION_SHOWCASE_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectOccasionGallery(item.id)}
                className="group relative flex min-h-[210px] items-end overflow-hidden rounded-2xl border border-[#e3d2c5] bg-[#23130E] p-4 text-left shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-[#C69852] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] sm:min-h-[245px]"
              >
                <Image
                  src={item.photo.optimizedPath!}
                  alt={item.label}
                  fill
                  loading="lazy"
                  sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#160B08]/95 via-[#160B08]/35 to-transparent"
                />
                <span className="relative z-10 block">
                  <span className="inline-block rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#E4C387] backdrop-blur-sm">
                    {item.count} Designs
                  </span>
                  <span className="mt-1.5 block font-serif text-lg font-medium leading-snug text-white">
                    {item.label}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 06. CURATED DESIGN COLLECTIONS + FILTERABLE GALLERY WALL */}
      <section
        id="cake-wall"
        aria-labelledby="cake-wall-title"
        className="deferred-section scroll-mt-24 bg-[#FFFDF9] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="studio-kicker">Curated Design Archive</p>
              <h2 id="cake-wall-title" className="studio-heading">
                Find a Cake for Your Celebration
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#6E5349]">
                Explore {galleryPhotos.length} authentic handcrafted cakes from our Guntur bakery. Tap
                any design to zoom in, share, or enquire on WhatsApp.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="rounded-full border border-[#e6d7cc] bg-[#FAF4ED] px-3 py-1.5 text-[11px] font-semibold text-[#783C2D]">
                {filteredPhotos.length} {filteredPhotos.length === 1 ? "design" : "designs"}
              </span>
              <div
                role="group"
                aria-label="Gallery layout"
                className="inline-flex rounded-full border border-[#e6d7cc] bg-[#FAF4ED] p-1"
              >
                <button
                  type="button"
                  onClick={() => setWallView("masonry")}
                  aria-pressed={wallView === "masonry"}
                  aria-label="Masonry view"
                  className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[11px] font-semibold transition ${
                    wallView === "masonry" ? "bg-[#23130E] text-white" : "text-[#6D5146] hover:bg-white"
                  }`}
                >
                  <Rows3 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Masonry</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWallView("spotlight")}
                  aria-pressed={wallView === "spotlight"}
                  aria-label="Grid view"
                  className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[11px] font-semibold transition ${
                    wallView === "spotlight" ? "bg-[#23130E] text-white" : "text-[#6D5146] hover:bg-white"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </button>
              </div>
            </div>
          </div>

          {/* 6 Style Collections Strip */}
          <div className="no-scrollbar mb-6 flex gap-2.5 overflow-x-auto pb-1">
            {SIGNATURE_COLLECTIONS.map((col) => {
              const active = collectionFilter === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => selectCollectionGallery(col.id)}
                  className={`flex min-h-12 shrink-0 items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors ${
                    active
                      ? "border-[#23130E] bg-[#23130E] text-white"
                      : "border-[#e6d7cc] bg-[#FAF4ED] text-[#23130E] hover:border-[#C69852]"
                  }`}
                >
                  <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-white">
                    <Image
                      src={col.thumbnail.optimizedPath!}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </span>
                  <span>
                    <span className="block whitespace-nowrap text-xs font-semibold">{col.name}</span>
                    <span
                      className={`block whitespace-nowrap text-[10px] ${
                        active ? "text-[#E4C387]" : "text-[#7A5D52]"
                      }`}
                    >
                      {col.photos.length} Designs
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="mb-3 inline-flex rounded-full border border-[#e6d7cc] bg-[#FAF4ED] p-1"
            role="tablist"
            aria-label="Browse cakes by occasion or design"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "occasion"}
              onClick={() => {
                setFilterMode("occasion");
                setGalleryCategory("all");
                setCollectionFilter(null);
              }}
              className={`min-h-10 rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                filterMode === "occasion" ? "bg-[#23130E] text-white shadow-sm" : "text-[#6D5146] hover:text-[#23130E]"
              }`}
            >
              By Occasion
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "design"}
              onClick={() => {
                setFilterMode("design");
                setGalleryCategory("all");
                setCollectionFilter(null);
              }}
              className={`min-h-10 rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                filterMode === "design" ? "bg-[#23130E] text-white shadow-sm" : "text-[#6D5146] hover:text-[#23130E]"
              }`}
            >
              By Design
            </button>
          </div>

          <div
            className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-2"
            role="group"
            aria-label={`${filterMode === "occasion" ? "Occasion" : "Design"} filters`}
          >
            <button
              type="button"
              onClick={() => {
                setGalleryCategory("all");
                setCollectionFilter(null);
              }}
              aria-pressed={galleryCategory === "all" && !collectionFilter}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                galleryCategory === "all" && !collectionFilter
                  ? "border-[#C84359] bg-[#C84359] text-white"
                  : "border-[#e6d7cc] bg-white text-[#6D5146] hover:bg-[#FAF4ED]"
              }`}
            >
              All Designs
            </button>
            {currentFilters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setCollectionFilter(null);
                  setGalleryCategory(filter.id);
                }}
                aria-pressed={galleryCategory === filter.id && !collectionFilter}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                  galleryCategory === filter.id && !collectionFilter
                    ? "border-[#C84359] bg-[#C84359] text-white"
                    : "border-[#e6d7cc] bg-white text-[#6D5146] hover:bg-[#FAF4ED]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {selectedCollection && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#e6d7cc] bg-[#FAF4ED] px-3.5 py-2 text-xs text-[#23130E]">
              <span>
                Showing curated collection: <strong>{selectedCollection.name}</strong>
              </span>
              <button
                type="button"
                onClick={() => setCollectionFilter(null)}
                className="ml-auto rounded-full border border-[#d9c7ba] bg-white px-3 py-1 text-[11px] font-semibold hover:border-[#C84359]"
              >
                Show all
              </button>
            </div>
          )}

          {visiblePhotos.length > 0 ? (
            wallView === "masonry" ? (
              <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4 xl:columns-5">
                {visiblePhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={(e) => openPhotoInLightbox(photo.id, e.currentTarget)}
                    aria-label={`Open cake: ${photo.alt || "Handcrafted cake"}`}
                    className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#e9dbd1] bg-white p-1.5 text-left shadow-[0_12px_28px_-22px_rgba(35,19,14,0.35)] transition-[border-color,box-shadow] duration-300 hover:border-[#C69852] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] sm:mb-4"
                  >
                    <div className="relative overflow-hidden rounded-xl bg-[#FAF4ED]">
                      <Image
                        src={photo.optimizedPath!}
                        alt={photo.alt || "Handcrafted Cake Roven celebration cake"}
                        width={photo.width || 900}
                        height={photo.height || 1200}
                        sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 20vw"
                        loading="lazy"
                        className="h-auto w-full transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#180D0A]/85 via-[#180D0A]/25 to-transparent p-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                        <span className="truncate text-[10px] font-medium text-white">
                          {photo.collections?.[0] || "Inspect design"}
                        </span>
                        <Maximize2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-white" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {visiblePhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={(e) => openPhotoInLightbox(photo.id, e.currentTarget)}
                    aria-label={`Open cake: ${photo.alt || "Handcrafted cake"}`}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e9dbd1] bg-white p-2 text-left shadow-[0_12px_28px_-22px_rgba(35,19,14,0.35)] transition-[border-color,box-shadow] duration-300 hover:border-[#C69852] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#FAF4ED]">
                      <Image
                        src={photo.optimizedPath!}
                        alt={photo.alt || "Handcrafted Cake Roven celebration cake"}
                        fill
                        sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                        loading="lazy"
                        className="object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-1 pt-2.5">
                      <span className="truncate text-[11px] font-semibold text-[#23130E]">
                        {photo.collections?.[0] || "Cake Studio"}
                      </span>
                      <Maximize2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#C84359]" />
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : (
            <p className="rounded-2xl border border-dashed border-[#e6d7cc] bg-[#FAF4ED] p-8 text-center text-sm text-[#7A5D52]">
              No designs found in this filter. Try selecting another occasion or style.
            </p>
          )}

          <div className="mt-8">
            <CakeLookbook onOpen={(id) => openPhotoInLightbox(id)} />
          </div>
        </div>
      </section>

      {/* 07. CUSTOM CAKE EXPERIENCE (2 kg+ CONCIERGE) */}
      <CustomCakeConciergeBand />
      {(() => {
        const review = CUSTOMER_REVIEWS.find((item) => item.category === "Custom Cakes" && item.originalDateLabel.includes("month"));
        return review ? <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8" aria-label="Recent cake review"><article className="rounded-2xl border border-[#ead7d7] bg-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-8"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D54F62]">Recent cake customer</p><p className="mt-2 max-w-3xl text-sm leading-6 text-[#614b45]">“{review.reviewText}”</p><p className="mt-3 text-[10px] text-[#967d75]"><strong className="text-[#783C2D]">{review.reviewerName}</strong> · {review.originalDateLabel} · Google</p></div><a href={GOOGLE_MAPS_SEARCH_URL} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[#e6cdd0] px-4 text-xs font-semibold text-[#9f4755] sm:mt-0">Read source on Google</a></article></section> : null;
      })()}

      {/* 08. CRAFTSMANSHIP & KITCHEN STANDARDS */}
      <section
        aria-labelledby="craftsmanship-heading"
        className="deferred-section bg-[#FAF4ED] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="boutique-kicker">Kitchen Standards</p>
            <h2 id="craftsmanship-heading" className="boutique-heading mx-auto max-w-2xl">
              Baked &amp; Finished Fresh in Guntur
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Award,
                title: "Finished to Order",
                desc: "Every celebration cake and sponge is assembled fresh at our Brindavan Gardens kitchen — never frozen inventory.",
              },
              {
                icon: ShieldCheck,
                title: "Eggless & Multi-Weight Ready",
                desc: "Order any cake from ½ kg to 5 kg in Standard or Eggless sponge across our full menu of classic and signature flavours.",
              },
              {
                icon: Truck,
                title: "Safe Guntur Delivery",
                desc: `Delivered across our ${STORE_CONFIG.deliveryRadiusKm} km Guntur zone with free delivery on orders above ₹${STORE_CONFIG.freeDeliveryThreshold}.`,
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="rounded-2xl border border-[#e6d7cc] bg-[#FFFDF9] p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF2EA] text-[#9B6529]">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-[#23130E]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#6D5146] sm:text-sm sm:leading-6">
                    {pillar.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 09. CAKES IN MOTION FILM ARCHIVE */}
      <section
        aria-labelledby="world-reels-title"
        className="deferred-section bg-[#1A0F0C] py-12 text-white sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E4C387]">
                Cake Films
              </p>
              <h2
                id="world-reels-title"
                className="mt-1.5 font-serif text-3xl font-medium text-[#FFFDF9] sm:text-4xl"
              >
                See Our Cakes in Motion
              </h2>
              <p className="mt-2 text-sm text-[#CBB5AA]">
                Watch frosting textures, gold details, and tier finishes up close.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewer({ type: "video", index: 0 })}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#C84359] px-5 text-xs font-semibold text-white transition hover:bg-[#AD3448] sm:self-auto"
            >
              Open Fullscreen Reels
              <Expand aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {galleryVideos.map((video, index) => (
              <div
                key={video.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-black/30"
                style={{
                  aspectRatio:
                    video.width && video.height && video.width > video.height
                      ? `${video.width} / ${video.height}`
                      : `${video.width || 9} / ${video.height || 16}`,
                }}
              >
                <AutoVideo
                  media={video}
                  pauseAll={Boolean(viewer)}
                  onOpen={() => setViewer({ type: "video", index })}
                  className="h-full"
                />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 10. REAL CUSTOMER REVIEWS (Verified Cake Quotes Only) */}
      {reviewCount > 0 && (
        <div className="deferred-section bg-[#FFFDF9] text-[#452923]">
          <Reviews />
        </div>
      )}

      {/* 11. ELEGANT FINAL SHOPPING & VISIT CTA */}
      <section className="border-t border-[#e8d9ce] bg-[#FAF4ED] text-[#23130E]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div>
            <p className="boutique-kicker">Visit Cake Roven</p>
            <h2 className="boutique-heading">Let’s Make Your Celebration Unforgettable</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#6D5146]">
              Order ½ kg or 1 kg cakes directly online for delivery across Guntur, or connect with
              our bakery team for bespoke celebration orders of 2 kg or more.
            </p>
            <address className="mt-4 not-italic text-xs leading-5 text-[#7B5E52]">
              {STORE_CONFIG.address}
              <br />
              <a href={`tel:${STORE_CONFIG.phone}`} className="font-semibold underline underline-offset-2">
                {STORE_CONFIG.phone}
              </a>
            </address>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={STORE_MAP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C69852] bg-white px-5 text-xs font-semibold text-[#23130E] hover:bg-[#FFFDF9]"
            >
              Get Directions <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#cake-catalog"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#C84359] px-5 text-xs font-semibold text-white hover:bg-[#AD3448]"
            >
              Order a Cake <Sparkles className="h-4 w-4" />
            </a>
            <Link
              href="/cakes#cake-wall"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e1d0c3] bg-white px-5 text-xs font-semibold text-[#6D4438] hover:bg-[#FFFDF9]"
            >
              Browse Design Archive <Camera className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Modals & Lightbox */}
      <CakeQuickViewModal
        cake={quickViewCake}
        initialWeight={quickViewWeight}
        onClose={() => setQuickViewCake(null)}
      />

      <FoodDetailModal
        item={pastryModalItem}
        cartItem={pastryModalCartItem ?? undefined}
        onClose={() => {
          setPastryModalItem(null);
          setPastryModalCartItem(null);
        }}
      />

      <CakeReelsViewer
        viewer={viewer}
        onClose={closeViewer}
        photos={filteredPhotos}
        videos={galleryVideos}
      />
    </div>
  );
}
