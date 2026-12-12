"use client";

import { useEffect, useRef } from "react";

interface GoogleDeliveryMapProps {
  position: { lat: number; lng: number };
  storePosition: { lat: number; lng: number };
  hasCustomerPin: boolean;
  onPinChange: (lat: number, lng: number) => void;
  onAddressChange?: (address: { street?: string; city?: string; pincode?: string }) => void;
  onMapError: (message: string) => void;
}

const SCRIPT_ID = "google-maps-js";

function loadGoogleMaps(apiKey: string) {
  return new Promise<void>((resolve, reject) => {
    if ((window as any).google?.maps) { resolve(); return; }
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) { existing.addEventListener("load", () => resolve(), { once: true }); return; }
    const callbackName = "__cakeRovenGoogleMapsReady";
    (window as any)[callbackName] = () => resolve();
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&callback=${callbackName}`;
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });
}

export function GoogleDeliveryMap({ position, storePosition, hasCustomerPin, onPinChange, onAddressChange, onMapError }: GoogleDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const pinChangeRef = useRef(onPinChange);
  const addressChangeRef = useRef(onAddressChange);
  const errorRef = useRef(onMapError);
  pinChangeRef.current = onPinChange;
  addressChangeRef.current = onAddressChange;
  errorRef.current = onMapError;

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !containerRef.current) return;
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    void loadGoogleMaps(apiKey).then(() => {
      if (disposed || !containerRef.current) return;
      const google = (window as any).google;
      const map = new google.maps.Map(containerRef.current, { center: position, zoom: 15, mapTypeControl: false, streetViewControl: false, fullscreenControl: false, gestureHandling: "greedy" });
      const refreshMapSize = () => {
        if (!disposed) google.maps.event.trigger(map, "resize");
      };
      window.requestAnimationFrame(refreshMapSize);
      window.setTimeout(refreshMapSize, 180);
      resizeObserver = typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(refreshMapSize)
        : null;
      if (resizeObserver && containerRef.current) resizeObserver.observe(containerRef.current);
      const marker = new google.maps.Marker({ map: hasCustomerPin ? map : null, position, draggable: true, title: "Delivery location" });
      new google.maps.Marker({ map, position: storePosition, title: "Cake Roven", clickable: false, icon: { path: google.maps.SymbolPath.CIRCLE, scale: 7, fillColor: "#2B1D14", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2 } });
      new google.maps.Circle({ map, center: storePosition, radius: 7000, fillColor: "#DD6B20", fillOpacity: 0.08, strokeColor: "#783C2D", strokeOpacity: 0.7, strokeWeight: 2, clickable: false });
      const geocoder = new google.maps.Geocoder();
      const report = (lat: number, lng: number) => {
        pinChangeRef.current(lat, lng);
        geocoder.geocode({ location: { lat, lng } }, (results: any[], status: string) => {
          if (status !== "OK" || !results?.[0]) return;
          const components = results[0].address_components ?? [];
          const find = (type: string) => components.find((component: any) => component.types?.includes(type))?.long_name ?? "";
          addressChangeRef.current?.({ street: [find("route"), find("sublocality_level_1") || find("neighborhood")].filter(Boolean).join(", "), city: find("locality") || find("administrative_area_level_2"), pincode: find("postal_code") });
        });
      };
      marker.addListener("dragend", () => { const p = marker.getPosition(); if (p) report(p.lat(), p.lng()); });
      map.addListener("click", (event: any) => { if (!event.latLng) return; marker.setMap(map); marker.setPosition(event.latLng); report(event.latLng.lat(), event.latLng.lng()); });
      mapRef.current = map; markerRef.current = marker;
    }).catch(() => { if (!disposed) errorRef.current("Google Maps could not load. Use the fallback map or enter your address manually."); });
    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const marker = markerRef.current;
    const map = mapRef.current;
    if (!marker || !map) return;
    marker.setPosition(position);
    marker.setMap(hasCustomerPin ? map : null);
    map.panTo(position);
  }, [position.lat, position.lng, hasCustomerPin]);

  return <div ref={containerRef} className="h-full w-full bg-[#F5EFE6]" role="application" aria-label="Google map. Drag the delivery pin or tap the map to move it." />;
}
