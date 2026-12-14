"use client";

import { useEffect, useRef } from "react";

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

export function LiveRiderMap({ rider, destination, label = "Live delivery location" }: LiveRiderMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const riderMarkerRef = useRef<any>(null);
  const destinationMarkerRef = useRef<any>(null);
  const riderLatitude = rider?.latitude;
  const riderLongitude = rider?.longitude;
  const destinationLatitude = destination?.latitude;
  const destinationLongitude = destination?.longitude;

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !containerRef.current || riderLatitude == null || riderLongitude == null) return;
    let disposed = false;
    void loadMaps(apiKey).then(() => {
      if (disposed || !containerRef.current) return;
      const google = (window as any).google;
      const riderPosition = { lat: riderLatitude, lng: riderLongitude };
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
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 9, fillColor: "#D54F62", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 },
      });
      let destinationMarker: any;
      if (destinationLatitude != null && destinationLongitude != null) {
        destinationMarker = new google.maps.Marker({ map, position: { lat: destinationLatitude, lng: destinationLongitude }, title: "Delivery location", label: "D" });
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(riderPosition);
        bounds.extend({ lat: destinationLatitude, lng: destinationLongitude });
        map.fitBounds(bounds, 56);
      }
      mapRef.current = map;
      riderMarkerRef.current = riderMarker;
      destinationMarkerRef.current = destinationMarker;
    }).catch(() => undefined);
    return () => { disposed = true; mapRef.current = null; riderMarkerRef.current = null; destinationMarkerRef.current = null; };
  }, [riderLatitude, riderLongitude, destinationLatitude, destinationLongitude]);

  useEffect(() => {
    if (riderLatitude == null || riderLongitude == null || !riderMarkerRef.current || !mapRef.current) return;
    const position = { lat: riderLatitude, lng: riderLongitude };
    riderMarkerRef.current.setPosition(position);
    mapRef.current.panTo(position);
  }, [riderLatitude, riderLongitude]);

  if (!rider) {
    return <div className="rounded-xl border border-[#ead3d6] bg-[#FFF8F9] p-3 text-[11px] text-[#783C2D]">{label} will appear here after the assigned rider starts sharing GPS.</div>;
  }

  return <div className="overflow-hidden rounded-xl border border-[#ead3d6] bg-[#F5EFE6]"><div className="flex items-center justify-between border-b border-[#ead3d6] bg-white px-3 py-2"><p className="text-[10px] font-bold uppercase tracking-wider text-[#783C2D]">{label}</p><span className="text-[10px] text-emerald-700">Live GPS</span></div><div ref={containerRef} className="h-52 w-full" role="application" aria-label={label} /><p className="bg-white px-3 py-2 text-[10px] text-[#846b65]">Location updates automatically while the rider is on delivery.</p></div>;
}
