"use client";

import { useEffect, useRef } from "react";
import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import { OPENFREEMAP_STYLE_URL } from "@/lib/map-config";

interface InteractiveDeliveryMapProps {
  position: { lat: number; lng: number };
  storePosition: { lat: number; lng: number };
  hasCustomerPin: boolean;
  onPinChange: (lat: number, lng: number) => void;
  onMapError: (message: string) => void;
}

const COVERAGE_SOURCE_ID = "cake-roven-delivery-coverage";
const COVERAGE_RADIUS_METERS = 7000;

function createCoverageCircle(center: { lat: number; lng: number }) {
  const earthRadiusMeters = 6_371_000;
  const angularDistance = COVERAGE_RADIUS_METERS / earthRadiusMeters;
  const latitude = (center.lat * Math.PI) / 180;
  const longitude = (center.lng * Math.PI) / 180;
  const coordinates: [number, number][] = [];

  for (let step = 0; step <= 64; step += 1) {
    const bearing = (step / 64) * 2 * Math.PI;
    const circleLatitude = Math.asin(
      Math.sin(latitude) * Math.cos(angularDistance) +
        Math.cos(latitude) * Math.sin(angularDistance) * Math.cos(bearing),
    );
    const circleLongitude =
      longitude +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(latitude),
        Math.cos(angularDistance) - Math.sin(latitude) * Math.sin(circleLatitude),
      );

    coordinates.push([
      (circleLongitude * 180) / Math.PI,
      (circleLatitude * 180) / Math.PI,
    ]);
  }

  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "Polygon" as const, coordinates: [coordinates] },
  };
}

function createMapMarker(className: string, label: string) {
  const marker = document.createElement("div");
  marker.className = className;
  marker.setAttribute("aria-label", label);
  marker.title = label;
  if (className === "delivery-map-marker-anchor") {
    const pin = document.createElement("span");
    pin.className = "delivery-map-marker";
    pin.innerHTML = "<span></span>";
    marker.appendChild(pin);
  }
  return marker;
}

export function InteractiveDeliveryMap({
  position,
  storePosition,
  hasCustomerPin,
  onPinChange,
  onMapError,
}: InteractiveDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<MapLibreMarker | null>(null);
  const addCustomerMarkerRef = useRef<
    ((lat: number, lng: number) => MapLibreMarker) | null
  >(null);
  const onPinChangeRef = useRef(onPinChange);
  const onMapErrorRef = useRef(onMapError);
  const currentStateRef = useRef({ position, storePosition, hasCustomerPin });

  onPinChangeRef.current = onPinChange;
  onMapErrorRef.current = onMapError;
  currentStateRef.current = { position, storePosition, hasCustomerPin };

  useEffect(() => {
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let resizeFrame = 0;
    let resizeTimeout = 0;

    void import("maplibre-gl")
      .then(({ default: maplibregl }) => {
        if (disposed || !containerRef.current) return;

        const current = currentStateRef.current;
        const map = new maplibregl.Map({
          container: containerRef.current,
          style: OPENFREEMAP_STYLE_URL,
          center: [current.position.lng, current.position.lat],
          zoom: current.hasCustomerPin ? 15 : 14,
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

        map.on("load", () => {
          map.addSource(COVERAGE_SOURCE_ID, {
            type: "geojson",
            data: createCoverageCircle(current.storePosition),
          });
          map.addLayer({
            id: "cake-roven-delivery-coverage-fill",
            type: "fill",
            source: COVERAGE_SOURCE_ID,
            paint: { "fill-color": "#DD6B20", "fill-opacity": 0.08 },
          });
          map.addLayer({
            id: "cake-roven-delivery-coverage-outline",
            type: "line",
            source: COVERAGE_SOURCE_ID,
            paint: {
              "line-color": "#783C2D",
              "line-width": 2,
              "line-opacity": 0.72,
              "line-dasharray": [3, 3],
            },
          });

          // Keep both reference points visible. This prevents a selected GPS/search
          // pin from appearing off-screen while still keeping the store context clear.
          const points = [
            [current.storePosition.lng, current.storePosition.lat] as [number, number],
            ...(current.hasCustomerPin
              ? [[current.position.lng, current.position.lat] as [number, number]]
              : []),
          ];
          if (points.length > 1) {
            const bounds = new maplibregl.LngLatBounds(points[0], points[0]);
            points.slice(1).forEach((point) => bounds.extend(point));
            map.fitBounds(bounds, { padding: 48, maxZoom: 15.5, duration: 0 });
          }
        });

        const storeMarker = createMapMarker("delivery-store-marker", "Cake Roven");
        new maplibregl.Marker({ element: storeMarker })
          .setLngLat([current.storePosition.lng, current.storePosition.lat])
          .addTo(map);

        const addCustomerMarker = (lat: number, lng: number) => {
          const element = createMapMarker(
            "delivery-map-marker-anchor",
            "Delivery location. Drag the pin or tap the map to move it.",
          );
          const marker = new maplibregl.Marker({
            element,
            draggable: true,
            anchor: "bottom",
          })
            .setLngLat([lng, lat])
            .addTo(map);
          let dragged = false;
          element.addEventListener("pointerdown", () => {
            dragged = false;
          });
          marker.on("dragstart", () => {
            dragged = true;
          });
          marker.on("dragend", () => {
            const point = marker.getLngLat();
            onPinChangeRef.current(point.lat, point.lng);
          });
          element.addEventListener("click", (event) => {
            event.stopPropagation();
            if (dragged) return;
            const point = marker.getLngLat();
            onPinChangeRef.current(point.lat, point.lng);
          });
          markerRef.current = marker;
          return marker;
        };
        addCustomerMarkerRef.current = addCustomerMarker;

        if (current.hasCustomerPin) {
          addCustomerMarker(current.position.lat, current.position.lng);
        }

        map.on("click", (event) => {
          const { lat, lng } = event.lngLat;
          if (!markerRef.current) addCustomerMarker(lat, lng);
          else markerRef.current.setLngLat([lng, lat]);
          onPinChangeRef.current(lat, lng);
        });

        let mapErrorReported = false;
        map.on("error", () => {
          if (mapErrorReported) return;
          mapErrorReported = true;
          onMapErrorRef.current(
            "Map tiles could not load. Check your connection, or use Current GPS or area search.",
          );
        });
      })
      .catch(() => {
        if (!disposed) {
          onMapErrorRef.current(
            "The interactive map could not load. You can still use Current GPS or search for an area.",
          );
        }
      });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      window.cancelAnimationFrame(resizeFrame);
      window.clearTimeout(resizeTimeout);
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      addCustomerMarkerRef.current = null;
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
      addCustomerMarkerRef.current?.(position.lat, position.lng);
      map.flyTo({ center: [position.lng, position.lat], zoom: Math.min(map.getZoom(), 15.5), duration: 250 });
      return;
    }

    markerRef.current.setLngLat([position.lng, position.lat]);
    map.panTo([position.lng, position.lat], { duration: 250 });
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
