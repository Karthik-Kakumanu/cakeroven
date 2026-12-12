"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";

interface InteractiveDeliveryMapProps {
  position: { lat: number; lng: number };
  storePosition: { lat: number; lng: number };
  hasCustomerPin: boolean;
  onPinChange: (lat: number, lng: number) => void;
  onMapError: (message: string) => void;
}

export function InteractiveDeliveryMap({
  position,
  storePosition,
  hasCustomerPin,
  onPinChange,
  onMapError,
}: InteractiveDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const coverageCircleRef = useRef<any>(null);
  const onPinChangeRef = useRef(onPinChange);
  const onMapErrorRef = useRef(onMapError);
  const currentStateRef = useRef({ position, storePosition, hasCustomerPin });

  onPinChangeRef.current = onPinChange;
  onMapErrorRef.current = onMapError;
  currentStateRef.current = { position, storePosition, hasCustomerPin };

  useEffect(() => {
    let disposed = false;
    let map: LeafletMap | null = null;
    let marker: LeafletMarker | null = null;
    let resizeObserver: ResizeObserver | null = null;

    void import("leaflet")
      .then((L) => {
        if (disposed || !containerRef.current) return;

        const current = currentStateRef.current;
        map = L.map(containerRef.current, {
          center: [current.position.lat, current.position.lng],
          zoom: 16,
          scrollWheelZoom: false,
          zoomControl: false,
        });
        mapRef.current = map;
        L.control.zoom({ position: "bottomleft" }).addTo(map);

        // The picker opens inside an animated modal. Leaflet can measure the
        // container before the modal settles, leaving tiles in a narrow strip.
        const refreshMapSize = () => {
          if (!disposed && mapRef.current) {
            mapRef.current.invalidateSize({ animate: false, pan: false });
          }
        };
        window.requestAnimationFrame(refreshMapSize);
        window.setTimeout(refreshMapSize, 180);
        resizeObserver = typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(refreshMapSize)
          : null;
        if (resizeObserver && containerRef.current) resizeObserver.observe(containerRef.current);

        let tileErrorReported = false;
        const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        });
        tiles.on("tileerror", () => {
          if (tileErrorReported) return;
          tileErrorReported = true;
          onMapErrorRef.current(
            "Map tiles could not load. Check your connection, or use Current GPS or area search."
          );
        });
        tiles.addTo(map);

        L.circleMarker(
          [current.storePosition.lat, current.storePosition.lng],
          {
            radius: 7,
            color: "#ffffff",
            weight: 3,
            fillColor: "#2B1D14",
            fillOpacity: 1,
          }
        )
          .addTo(map)
          .bindTooltip("Cake Roven");

        coverageCircleRef.current = L.circle(
          [current.storePosition.lat, current.storePosition.lng],
          {
            radius: 7000,
            color: "#783C2D",
            weight: 2,
            opacity: 0.72,
            dashArray: "7 7",
            fillColor: "#DD6B20",
            fillOpacity: 0.08,
            interactive: false,
          }
        ).addTo(map);

        const makeMarker = (lat: number, lng: number) => {
          const nextMarker = L.marker([lat, lng], {
            draggable: true,
            bubblingMouseEvents: false,
            icon: L.divIcon({
              className: "delivery-map-div-icon",
              html: '<span class="delivery-map-marker"><span></span></span>',
              iconSize: [32, 40],
              iconAnchor: [16, 40],
            }),
          }).addTo(map!);
          nextMarker.bindTooltip("Drag this pin or tap the map to move it.");
          nextMarker.on("dragend", () => {
            const nextPosition = nextMarker.getLatLng();
            onPinChangeRef.current(nextPosition.lat, nextPosition.lng);
          });
          return nextMarker;
        };

        if (current.hasCustomerPin) {
          marker = makeMarker(current.position.lat, current.position.lng);
          markerRef.current = marker;
        }

        map.on("click", (event) => {
          if (!marker) {
            marker = makeMarker(event.latlng.lat, event.latlng.lng);
            markerRef.current = marker;
          } else {
            marker.setLatLng(event.latlng);
          }
          onPinChangeRef.current(event.latlng.lat, event.latlng.lng);
        });
      })
      .catch(() => {
        if (!disposed) {
          onMapErrorRef.current(
            "The interactive map could not load. You can still use Current GPS or search for an area."
          );
        }
      });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
      coverageCircleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!hasCustomerPin) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (!markerRef.current) {
      void import("leaflet").then((L) => {
        if (!mapRef.current || markerRef.current) return;
        const marker = L.marker([position.lat, position.lng], {
          draggable: true,
          bubblingMouseEvents: false,
          icon: L.divIcon({
            className: "delivery-map-div-icon",
            html: '<span class="delivery-map-marker"><span></span></span>',
            iconSize: [32, 40],
            iconAnchor: [16, 40],
          }),
        }).addTo(mapRef.current);
        marker.bindTooltip("Drag this pin or tap the map to move it.");
        marker.on("dragend", () => {
          const nextPosition = marker.getLatLng();
          onPinChangeRef.current(nextPosition.lat, nextPosition.lng);
        });
        markerRef.current = marker;
        mapRef.current.setView([position.lat, position.lng], mapRef.current.getZoom());
      });
      return;
    }

    markerRef.current.setLatLng([position.lat, position.lng]);
    map.panTo([position.lat, position.lng]);
  }, [hasCustomerPin, position.lat, position.lng]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-[#F5EFE6]"
      role="application"
      aria-label="Interactive delivery map. Drag the customer pin or tap the map to move it."
    />
  );
}
