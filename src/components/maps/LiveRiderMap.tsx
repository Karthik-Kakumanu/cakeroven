"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { CircleMarker as LeafletCircleMarker, Map as LeafletMap } from "leaflet";
import { ExternalLink, LocateFixed } from "lucide-react";
import { STORE_CONFIG } from "@/store/store-config";
import { calculateDistanceKm } from "@/components/maps/GoogleMapLocationPicker";

type Point = { latitude: number; longitude: number; accuracy?: number; updatedAt?: string };

interface LiveRiderMapProps {
  rider?: Point;
  destination?: { latitude?: number; longitude?: number };
  label?: string;
}

const SCRIPT_ID = "google-maps-js";

function loadMaps(apiKey: string) {
  return new Promise<void>((resolve, reject) => {
    if ((window as any).google?.maps) return resolve();
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")), { once: true });
      return;
    }
    const callback = `__cakeRovenLiveMapsReady_${Date.now()}`;
    (window as any)[callback] = () => resolve();
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&callback=${callback}`;
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });
}

function formatUpdatedAgo(updatedAt?: string) {
  if (!updatedAt) return "Live GPS";
  const time = new Date(updatedAt).getTime();
  if (!Number.isFinite(time)) return "Live GPS";
  const diffSec = Math.max(0, Math.round((Date.now() - time) / 1000));
  if (diffSec < 15) return "Updated just now";
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `Updated ${diffMin}m ago`;
  return "Live GPS";
}

export function LiveRiderMap({ rider, destination, label = "Live delivery location" }: LiveRiderMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<any>(null);
  const googleRiderMarkerRef = useRef<any>(null);
  const leafletMapRef = useRef<LeafletMap | null>(null);
  const leafletRiderMarkerRef = useRef<LeafletCircleMarker | null>(null);
  const [useLeaflet, setUseLeaflet] = useState(() => !process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);

  const riderLatitude = rider && Number.isFinite(Number(rider.latitude)) ? Number(rider.latitude) : undefined;
  const riderLongitude = rider && Number.isFinite(Number(rider.longitude)) ? Number(rider.longitude) : undefined;
  const destinationLatitude = destination && Number.isFinite(Number(destination.latitude)) ? Number(destination.latitude) : undefined;
  const destinationLongitude = destination && Number.isFinite(Number(destination.longitude)) ? Number(destination.longitude) : undefined;
  const hasRiderPin = riderLatitude != null && riderLongitude != null;

  const initialCoordsRef = useRef({ riderLatitude, riderLongitude, destinationLatitude, destinationLongitude });
  initialCoordsRef.current = { riderLatitude, riderLongitude, destinationLatitude, destinationLongitude };

  // Google Maps initialization (only when API key is configured and hasn't failed).
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || useLeaflet || !containerRef.current || !hasRiderPin) return;

    let disposed = false;
    void loadMaps(apiKey)
      .then(() => {
        if (disposed || !containerRef.current) return;
        const { riderLatitude: rLat, riderLongitude: rLng, destinationLatitude: dLat, destinationLongitude: dLng } = initialCoordsRef.current;
        if (rLat == null || rLng == null) return;
        const google = (window as any).google;
        const riderPosition = { lat: rLat, lng: rLng };
        const map = new google.maps.Map(containerRef.current, {
          center: riderPosition,
          zoom: 15,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: "greedy",
        });
        const riderMarker = new google.maps.Marker({
          map,
          position: riderPosition,
          title: "Delivery partner location",
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#D54F62",
            fillOpacity: 1,
            strokeColor: "#fff",
            strokeWeight: 3,
          },
        });
        new google.maps.Marker({
          map,
          position: { lat: STORE_CONFIG.latitude, lng: STORE_CONFIG.longitude },
          title: "Cake Roven",
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 7,
            fillColor: "#2B1D14",
            fillOpacity: 1,
            strokeColor: "#fff",
            strokeWeight: 2,
          },
        });
        if (dLat != null && dLng != null) {
          new google.maps.Marker({
            map,
            position: { lat: dLat, lng: dLng },
            title: "Delivery destination",
            label: "D",
          });
          const bounds = new google.maps.LatLngBounds();
          bounds.extend(riderPosition);
          bounds.extend({ lat: dLat, lng: dLng });
          map.fitBounds(bounds, 56);
        }
        googleMapRef.current = map;
        googleRiderMarkerRef.current = riderMarker;
      })
      .catch(() => {
        if (!disposed) setUseLeaflet(true);
      });

    return () => {
      disposed = true;
      googleMapRef.current = null;
      googleRiderMarkerRef.current = null;
    };
  }, [hasRiderPin, useLeaflet]);

  // Smooth Google Maps marker update on coordinate changes.
  useEffect(() => {
    if (useLeaflet || riderLatitude == null || riderLongitude == null || !googleRiderMarkerRef.current || !googleMapRef.current) return;
    const position = { lat: riderLatitude, lng: riderLongitude };
    googleRiderMarkerRef.current.setPosition(position);
    googleMapRef.current.panTo(position);
  }, [riderLatitude, riderLongitude, useLeaflet]);

  // Leaflet / OpenStreetMap fallback initialization.
  useEffect(() => {
    if (!useLeaflet || !containerRef.current || !hasRiderPin) return;

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;

    void import("leaflet").then((L) => {
      if (disposed || !containerRef.current) return;
      const { riderLatitude: rLat, riderLongitude: rLng, destinationLatitude: dLat, destinationLongitude: dLng } = initialCoordsRef.current;
      if (rLat == null || rLng == null) return;

      const map = L.map(containerRef.current, {
        center: [rLat, rLng],
        zoom: 15,
        scrollWheelZoom: false,
        zoomControl: false,
      });
      leafletMapRef.current = map;
      L.control.zoom({ position: "bottomleft" }).addTo(map);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      const refreshSize = () => {
        if (!disposed && leafletMapRef.current) {
          leafletMapRef.current.invalidateSize({ animate: false, pan: false });
        }
      };
      window.requestAnimationFrame(refreshSize);
      window.setTimeout(refreshSize, 200);
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(refreshSize);
        resizeObserver.observe(containerRef.current);
      }

      // Store pin
      L.circleMarker([STORE_CONFIG.latitude, STORE_CONFIG.longitude], {
        radius: 6,
        color: "#ffffff",
        weight: 2,
        fillColor: "#2B1D14",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip("Cake Roven");

      // Destination pin
      if (dLat != null && dLng != null) {
        L.circleMarker([dLat, dLng], {
          radius: 8,
          color: "#ffffff",
          weight: 2.5,
          fillColor: "#DD6B20",
          fillOpacity: 1,
        })
          .addTo(map)
          .bindTooltip("Delivery location");
      }

      // Live Rider pin
      const riderMarker = L.circleMarker([rLat, rLng], {
        radius: 10,
        color: "#ffffff",
        weight: 3,
        fillColor: "#D54F62",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip("Delivery partner", { permanent: true, direction: "top" });
      leafletRiderMarkerRef.current = riderMarker;

      if (dLat != null && dLng != null) {
        const bounds = L.latLngBounds([
          [rLat, rLng],
          [dLat, dLng],
        ]);
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
      }
    });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
      leafletRiderMarkerRef.current = null;
    };
  }, [hasRiderPin, useLeaflet]);

  // Smooth Leaflet marker update on coordinate changes.
  useEffect(() => {
    if (!useLeaflet || riderLatitude == null || riderLongitude == null || !leafletRiderMarkerRef.current || !leafletMapRef.current) return;
    leafletRiderMarkerRef.current.setLatLng([riderLatitude, riderLongitude]);
    leafletMapRef.current.panTo([riderLatitude, riderLongitude]);
  }, [riderLatitude, riderLongitude, useLeaflet]);

  if (!hasRiderPin) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-[#ead3d6] bg-[#FFF8F9] p-3.5 text-xs text-[#783C2D]">
        <LocateFixed className="h-4 w-4 shrink-0 text-[#D54F62] animate-pulse" />
        <span>{label} will appear here as soon as the assigned rider shares live GPS.</span>
      </div>
    );
  }

  const distanceKm =
    destinationLatitude != null && destinationLongitude != null
      ? calculateDistanceKm(riderLatitude!, riderLongitude!, destinationLatitude, destinationLongitude)
      : null;

  return (
    <div className="overflow-hidden rounded-xl border border-[#ead3d6] bg-[#F5EFE6]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ead3d6] bg-white px-3 py-2">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#783C2D]">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          {label}
        </p>
        <div className="flex items-center gap-2 text-[10px]">
          {distanceKm != null && (
            <span className="font-semibold text-[#783C2D]">{distanceKm.toFixed(1)} km away</span>
          )}
          <span className="text-emerald-700 font-semibold">{formatUpdatedAgo(rider?.updatedAt)}</span>
        </div>
      </div>
      <div ref={containerRef} className="h-56 w-full" role="application" aria-label={label} />
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 text-[10px] text-[#846b65]">
        <span>Live coordinates refresh automatically while the rider is on delivery.</span>
        <a
          href={`https://www.google.com/maps?q=${riderLatitude},${riderLongitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[#D54F62] hover:underline"
        >
          Open in Google Maps
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
