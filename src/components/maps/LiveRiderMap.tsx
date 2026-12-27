"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import { ExternalLink, LocateFixed } from "lucide-react";
import { OPENFREEMAP_STYLE_URL } from "@/lib/map-config";
import { STORE_CONFIG } from "@/store/store-config";
import { calculateDistanceKm } from "@/components/maps/GoogleMapLocationPicker";

type Point = { latitude: number; longitude: number; accuracy?: number; updatedAt?: string };

interface LiveRiderMapProps {
  rider?: Point;
  destination?: { latitude?: number; longitude?: number };
  label?: string;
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

function createMapMarker(className: string, label: string) {
  const marker = document.createElement("div");
  marker.className = className;
  marker.setAttribute("aria-label", label);
  marker.title = label;
  return marker;
}

export function LiveRiderMap({ rider, destination, label = "Live delivery location" }: LiveRiderMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const riderMarkerRef = useRef<MapLibreMarker | null>(null);
  const currentCoordsRef = useRef<{
    riderLatitude?: number;
    riderLongitude?: number;
    destinationLatitude?: number;
    destinationLongitude?: number;
  }>({});
  const [mapError, setMapError] = useState("");

  const riderLatitude = rider && Number.isFinite(Number(rider.latitude)) ? Number(rider.latitude) : undefined;
  const riderLongitude = rider && Number.isFinite(Number(rider.longitude)) ? Number(rider.longitude) : undefined;
  const destinationLatitude = destination && Number.isFinite(Number(destination.latitude)) ? Number(destination.latitude) : undefined;
  const destinationLongitude = destination && Number.isFinite(Number(destination.longitude)) ? Number(destination.longitude) : undefined;
  const hasRiderPin = riderLatitude != null && riderLongitude != null;

  currentCoordsRef.current = { riderLatitude, riderLongitude, destinationLatitude, destinationLongitude };

  useEffect(() => {
    if (!hasRiderPin || !containerRef.current) return;

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let resizeFrame = 0;
    let resizeTimeout = 0;

    void import("maplibre-gl")
      .then(({ default: maplibregl }) => {
        if (disposed || !containerRef.current) return;
        const current = currentCoordsRef.current;
        if (current.riderLatitude == null || current.riderLongitude == null) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: OPENFREEMAP_STYLE_URL,
          center: [current.riderLongitude, current.riderLatitude],
          zoom: 15,
          scrollZoom: false,
        });
        mapRef.current = map;
        map.addControl(new maplibregl.NavigationControl(), "bottom-left");

        const refreshMapSize = () => {
          if (!disposed) map.resize();
        };
        resizeFrame = window.requestAnimationFrame(refreshMapSize);
        resizeTimeout = window.setTimeout(refreshMapSize, 180);
        resizeObserver =
          typeof ResizeObserver !== "undefined"
            ? new ResizeObserver(refreshMapSize)
            : null;
        if (resizeObserver && containerRef.current) {
          resizeObserver.observe(containerRef.current);
        }

        new maplibregl.Marker({
          element: createMapMarker("delivery-store-marker", "Cake Roven"),
        })
          .setLngLat([STORE_CONFIG.longitude, STORE_CONFIG.latitude])
          .addTo(map);

        if (
          current.destinationLatitude != null &&
          current.destinationLongitude != null
        ) {
          new maplibregl.Marker({
            element: createMapMarker("delivery-destination-marker", "Delivery destination"),
          })
            .setLngLat([current.destinationLongitude, current.destinationLatitude])
            .addTo(map);
        }

        const riderMarker = new maplibregl.Marker({
          element: createMapMarker("delivery-rider-marker", "Delivery partner"),
          anchor: "center",
        })
          .setLngLat([current.riderLongitude, current.riderLatitude])
          .addTo(map);
        riderMarkerRef.current = riderMarker;

        if (
          current.destinationLatitude != null &&
          current.destinationLongitude != null
        ) {
          map.fitBounds(
            [
              [current.riderLongitude, current.riderLatitude],
              [current.destinationLongitude, current.destinationLatitude],
            ],
            { padding: 36, maxZoom: 16 },
          );
        }

        let mapErrorReported = false;
        map.on("error", () => {
          if (mapErrorReported) return;
          mapErrorReported = true;
          setMapError("The live map could not load. The latest GPS position is shown above.");
        });
      })
      .catch(() => {
        if (!disposed) {
          setMapError("The live map could not load. The latest GPS position is shown above.");
        }
      });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      window.cancelAnimationFrame(resizeFrame);
      window.clearTimeout(resizeTimeout);
      mapRef.current?.remove();
      mapRef.current = null;
      riderMarkerRef.current = null;
    };
  }, [hasRiderPin]);

  useEffect(() => {
    if (riderLatitude == null || riderLongitude == null) return;
    const position = [riderLongitude, riderLatitude] as [number, number];
    riderMarkerRef.current?.setLngLat(position);
    mapRef.current?.panTo(position);
  }, [riderLatitude, riderLongitude]);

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
      {mapError && <p className="bg-amber-50 px-3 py-2 text-[11px] text-amber-900" role="alert">{mapError}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 text-[10px] text-[#846b65]">
        <span>Live coordinates refresh automatically while the rider is on delivery.</span>
        <a
          href={`https://www.openstreetmap.org/?mlat=${riderLatitude}&mlon=${riderLongitude}#map=16/${riderLatitude}/${riderLongitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[#D54F62] hover:underline"
        >
          Open in OpenStreetMap
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
