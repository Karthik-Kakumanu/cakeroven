"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { SavedAddress } from "@/types/cafe";
import { STORE_CONFIG } from "@/store/store-config";
import { isWithinDeliveryRadius } from "@/lib/delivery-coverage";
import { InteractiveDeliveryMap } from "@/components/maps/InteractiveDeliveryMap";
import {
  Navigation,
  Search,
  Check,
  ArrowLeft,
  Home,
  Briefcase,
  Users,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";

// Cake Roven Bakery & Continental exact location in Brindavan Gardens, Guntur
export const CAKE_ROVEN_LOCATION = {
  name: "Cake Roven — Bakery & Continental",
  address: STORE_CONFIG.address,
  lat: STORE_CONFIG.latitude,
  lng: STORE_CONFIG.longitude,
};

// Maximum delivery boundary radius strictly for Guntur City (in kilometers)
export const MAX_GUNTUR_DELIVERY_RADIUS_KM = STORE_CONFIG.deliveryRadiusKm;

// Representative locality pins; GPS is needed for an exact doorstep location.
export const GUNTUR_LANDMARKS = [
  { name: "Brindavan Gardens Main Road", area: "Brindavan Gardens", lat: 16.3117, lng: 80.4285, pincode: "522006" },
  { name: "3rd Line, Brindavan Gardens", area: "Brindavan Gardens", lat: 16.3128, lng: 80.4294, pincode: "522006" },
  { name: "Lakshmipuram Main Road", area: "Lakshmipuram", lat: 16.3055, lng: 80.4362, pincode: "522007" },
  { name: "Brodipet 4/2", area: "Brodipet", lat: 16.3021, lng: 80.4428, pincode: "522002" },
  { name: "Arundelpet Main Road", area: "Arundelpet", lat: 16.3082, lng: 80.4491, pincode: "522002" },
  { name: "Pattabhipuram Main Road", area: "Pattabhipuram", lat: 16.3182, lng: 80.4225, pincode: "522006" },
  { name: "Syamala Nagar", area: "Syamala Nagar", lat: 16.3214, lng: 80.4189, pincode: "522006" },
  { name: "Vidya Nagar 1st Lane", area: "Vidya Nagar", lat: 16.3168, lng: 80.4351, pincode: "522007" },
  { name: "Amaravathi Road", area: "Gorantla", lat: 16.3341, lng: 80.4072, pincode: "522034" },
  { name: "Koretipadu Main Road", area: "Koretipadu", lat: 16.3235, lng: 80.4312, pincode: "522007" },
  { name: "Gujjanagundla Ring Road", area: "Gujjanagundla", lat: 16.3015, lng: 80.4248, pincode: "522006" },
  { name: "Old Club Road", area: "Kothapet", lat: 16.2995, lng: 80.4452, pincode: "522001" },
  { name: "Collectorate / Lodge Center", area: "Collectorate Area", lat: 16.3045, lng: 80.4485, pincode: "522004" },
];

// Local fallback choices keep search useful when an external geocoder is slow
// or unavailable. Exact doorstep delivery is still checked from the selected
// coordinates and remains limited to the configured Guntur radius.
const INDIA_LOCATION_PRESETS = [
  { name: "Guntur, Andhra Pradesh", area: "Guntur", lat: 16.3067, lng: 80.4365, pincode: "522001" },
  { name: "Vijayawada, Andhra Pradesh", area: "Vijayawada", lat: 16.5062, lng: 80.6480, pincode: "520001" },
  { name: "Visakhapatnam, Andhra Pradesh", area: "Visakhapatnam", lat: 17.6868, lng: 83.2185, pincode: "530001" },
  { name: "Hyderabad, Telangana", area: "Hyderabad", lat: 17.3850, lng: 78.4867, pincode: "500001" },
  { name: "Bengaluru, Karnataka", area: "Bengaluru", lat: 12.9716, lng: 77.5946, pincode: "560001" },
  { name: "Chennai, Tamil Nadu", area: "Chennai", lat: 13.0827, lng: 80.2707, pincode: "600001" },
  { name: "Mumbai, Maharashtra", area: "Mumbai", lat: 19.0760, lng: 72.8777, pincode: "400001" },
  { name: "New Delhi, Delhi", area: "New Delhi", lat: 28.6139, lng: 77.2090, pincode: "110001" },
  { name: "Kolkata, West Bengal", area: "Kolkata", lat: 22.5726, lng: 88.3639, pincode: "700001" },
  { name: "Pune, Maharashtra", area: "Pune", lat: 18.5204, lng: 73.8567, pincode: "411001" },
  { name: "Ahmedabad, Gujarat", area: "Ahmedabad", lat: 23.0225, lng: 72.5714, pincode: "380001" },
  { name: "Jaipur, Rajasthan", area: "Jaipur", lat: 26.9124, lng: 75.7873, pincode: "302001" },
  { name: "Lucknow, Uttar Pradesh", area: "Lucknow", lat: 26.8467, lng: 80.9462, pincode: "226001" },
  { name: "Kochi, Kerala", area: "Kochi", lat: 9.9312, lng: 76.2673, pincode: "682001" },
  { name: "Bhubaneswar, Odisha", area: "Bhubaneswar", lat: 20.2961, lng: 85.8245, pincode: "751001" },
  { name: "Goa, India", area: "Panaji", lat: 15.4909, lng: 73.8278, pincode: "403001" },
] as const;

interface LocationSuggestion {
  id: string;
  name: string;
  displayName?: string;
  area: string;
  street: string;
  city: string;
  pincode: string;
  lat: number;
  lng: number;
  source: "area" | "search";
}

interface NominatimSearchResult {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  address?: Record<string, string | undefined>;
}

// Calculate Haversine distance in kilometers
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Strict Guntur City delivery validation rule
export function isWithinGunturCity(
  lat?: number,
  lng?: number,
  city?: string,
  pincode?: string,
  allowUnverifiedCoverage = false,
): { isDeliverable: boolean; reason?: string; distanceKm?: number } {
  if (!STORE_CONFIG.googlePlaceVerified && !allowUnverifiedCoverage) {
    return { isDeliverable: false, reason: "Delivery coverage is temporarily unavailable while the store location is verified." };
  }
  // Exact straight-line distance from the configured store is authoritative.
  if (typeof lat === "number" && typeof lng === "number" && !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
    const distance = calculateDistanceKm(lat, lng, CAKE_ROVEN_LOCATION.lat, CAKE_ROVEN_LOCATION.lng);
    if (!isWithinDeliveryRadius(distance, MAX_GUNTUR_DELIVERY_RADIUS_KM)) {
      return {
        isDeliverable: false,
        reason: `Location is ${distance.toFixed(2)} km away. Cake Roven delivers within ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km of the Guntur store.`,
        distanceKm: distance,
      };
    }
    return { isDeliverable: true, distanceKm: distance };
  }

  // 2. Strict Postal Code Check (Guntur district pincodes start with 522)
  if (pincode && pincode.trim().length >= 3) {
    const cleanPin = pincode.trim();
    if (!cleanPin.startsWith("522")) {
      return {
        isDeliverable: false,
        reason: `Pincode ${cleanPin} is outside Guntur. Cake Roven delivers strictly to Guntur City (Pincodes 522001 – 522034).`,
      };
    }
  }

  // 3. Strict City Name Check
  if (city && city.trim().length > 0) {
    const cleanCity = city.toLowerCase().trim();
    const gunturLocalities = ["guntur", "brindavan", "brodipet", "lakshmipuram", "arundelpet", "koretipadu", "pattabhipuram", "gorantla"];
    const hasGunturMatch = gunturLocalities.some((loc) => cleanCity.includes(loc));
    if (!hasGunturMatch) {
      return {
        isDeliverable: false,
        reason: `"${city}" is outside Guntur City. Cake Roven delivers strictly within Guntur City only.`,
      };
    }
  }

  void city;
  void pincode;
  return { isDeliverable: false, reason: `Choose an exact map pin to check the ${STORE_CONFIG.deliveryRadiusKm} km delivery area.` };
}

interface GoogleMapLocationPickerProps {
  onConfirmAddress: (address: Omit<SavedAddress, "id">) => void;
  onCancel: () => void;
  initialLocation?: { lat: number; lng: number };
  initialAddress?: SavedAddress;
  initialStatusMessage?: string;
}

type PinSource = "store" | "gps" | "area" | "map" | "search" | "saved";

export function GoogleMapLocationPicker({
  onConfirmAddress,
  onCancel,
  initialLocation = CAKE_ROVEN_LOCATION,
  initialAddress,
  initialStatusMessage = "",
}: GoogleMapLocationPickerProps) {
  const [coords, setCoords] = useState<{ lat: number; lng: number }>(initialLocation);
  const initialPinSource: PinSource =
    initialAddress?.locationSource === "area"
      ? "area"
      : initialAddress?.locationSource === "map"
        ? "map"
        : initialAddress?.locationSource === "search"
          ? "search"
        : initialAddress?.locationSource === "gps"
          ? "gps"
          : initialAddress?.latitude != null && initialAddress.longitude != null
            ? "saved"
            : initialLocation.lat === CAKE_ROVEN_LOCATION.lat &&
                initialLocation.lng === CAKE_ROVEN_LOCATION.lng
              ? "store"
              : "gps";
  const [pinSource, setPinSource] = useState<PinSource>(initialPinSource);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [remoteSuggestions, setRemoteSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearchingLocations, setIsSearchingLocations] = useState(false);
  const [hasSearchedLocations, setHasSearchedLocations] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [reverseGeocoding, setReverseGeocoding] = useState(false);
  const [addressDetails, setAddressDetails] = useState({
    flat: initialAddress?.flat ?? "",
    street: initialAddress?.street ?? "",
    landmark: initialAddress?.landmark ?? "",
    city: initialAddress?.city ?? "",
    pincode: initialAddress?.pincode ?? "",
    tag: initialAddress?.tag ?? ("Home" as SavedAddress["tag"]),
  });
  const [statusMessage, setStatusMessage] = useState(initialStatusMessage);
  const [gpsAccuracyMeters, setGpsAccuracyMeters] = useState<number | null>(null);
  const flatInputRef = useRef<HTMLInputElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const reverseGeocodeControllerRef = useRef<AbortController | null>(null);
  const searchControllerRef = useRef<AbortController | null>(null);
  const [showAddressDetails, setShowAddressDetails] = useState(Boolean(initialAddress));

  const distanceKm = useMemo(() => {
    return calculateDistanceKm(
      coords.lat,
      coords.lng,
      CAKE_ROVEN_LOCATION.lat,
      CAKE_ROVEN_LOCATION.lng
    );
  }, [coords]);
  const hasValidCoordinates =
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    Math.abs(coords.lat) <= 90 &&
    Math.abs(coords.lng) <= 180;
  const hasCustomerPin = hasValidCoordinates && pinSource !== "store";
  const hasCompleteAddress = Boolean(
    addressDetails.flat.trim() &&
    addressDetails.street.trim() &&
    addressDetails.city.trim() &&
    addressDetails.pincode.trim()
  );
  const isWithinRadius =
    hasValidCoordinates &&
    isWithinDeliveryRadius(distanceKm, MAX_GUNTUR_DELIVERY_RADIUS_KM);
  const isOutsideRadius = hasValidCoordinates && !isWithinRadius;


  // Strict Guntur City verification
  const deliveryEligibility = useMemo(() => {
    return isWithinGunturCity(
      coords.lat,
      coords.lng,
      addressDetails.city,
      addressDetails.pincode
    );
  }, [coords, addressDetails.city, addressDetails.pincode]);
  const canSaveAddress = hasCustomerPin && hasCompleteAddress && deliveryEligibility.isDeliverable;
  const deliveryStatusMessage = !hasCustomerPin
    ? "Set a customer pin with GPS, address search, or the interactive map before saving."
    : isOutsideRadius
      ? `Sorry, we don't deliver to this location. It is ${distanceKm.toFixed(2)} km from Cake Roven; delivery is limited to ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km straight-line.`
      : deliveryEligibility.isDeliverable
          ? `This pin is ${distanceKm.toFixed(2)} km straight-line from Cake Roven and within the delivery radius.`
          : deliveryEligibility.reason;

  // Refresh a saved GPS address when the picker opens.
  const fetchAddressForCoords = useCallback(async (lat: number, lng: number) => {
    reverseGeocodeControllerRef.current?.abort();
    const controller = new AbortController();
    reverseGeocodeControllerRef.current = controller;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 12000);
    setReverseGeocoding(true);
    try {
      const res = await fetch(
        `/api/geocode?action=reverse&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error(`Reverse geocoding failed with status ${res.status}`);
      const data = await res.json();
      if (controller.signal.aborted) return;
      const addr = data.address || {};
      const streetName =
        [addr.road, addr.suburb || addr.neighbourhood].filter(Boolean).join(", ");
      const cityName = addr.city || addr.town || addr.village || addr.county || "";
      const postCode = addr.postcode || "";

      if (!streetName && !cityName && !postCode) {
        setStatusMessage("No mapped address found at this point. Enter the street or area manually; the pin is unchanged.");
        return;
      }

      setAddressDetails((prev) => ({
        ...prev,
        street: streetName || prev.street,
        city: cityName || prev.city,
        pincode: postCode || prev.pincode,
        landmark: addr.amenity || addr.shop || prev.landmark,
      }));
      setStatusMessage((prev) =>
        prev.startsWith("Pin moved.") || prev.startsWith("Pin selected.")
          ? "Address found. Add your house or flat number, then save."
          : prev
      );
    } catch {
      if (controller.signal.aborted && !timedOut) return;
      setStatusMessage(
        timedOut
          ? "Address lookup took too long. Enter your street or area manually; the selected pin is unchanged."
          : "Could not look up street details. Enter your street or area manually; the selected pin is unchanged."
      );
    } finally {
      window.clearTimeout(timeout);
      if (reverseGeocodeControllerRef.current === controller) {
        reverseGeocodeControllerRef.current = null;
        setReverseGeocoding(false);
      }
    }
  }, []);

  const cancelAddressLookup = useCallback(() => {
    reverseGeocodeControllerRef.current?.abort();
    reverseGeocodeControllerRef.current = null;
    setReverseGeocoding(false);
    setStatusMessage("");
  }, []);

  useEffect(() => () => {
    reverseGeocodeControllerRef.current?.abort();
    searchControllerRef.current?.abort();
  }, []);

  useEffect(() => {
    if (initialPinSource === "gps") {
      fetchAddressForCoords(initialLocation.lat, initialLocation.lng);
    }
  }, [fetchAddressForCoords, initialLocation.lat, initialLocation.lng, initialPinSource]);

  // Detect exact GPS location using browser Geolocation API
  const handleDetectGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setStatusMessage("GPS is not supported by your device browser.");
      return;
    }
    setIsLocating(true);
    setStatusMessage("Requesting high-accuracy GPS coordinates…");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setAddressDetails((prev) => ({ ...prev, street: "", city: "", pincode: "" }));
        setCoords({ lat: latitude, lng: longitude });
        setGpsAccuracyMeters(Number.isFinite(position.coords.accuracy) ? Math.round(position.coords.accuracy) : null);
        setPinSource("gps");
        fetchAddressForCoords(latitude, longitude);
        setIsLocating(false);
        const distance = calculateDistanceKm(latitude, longitude, CAKE_ROVEN_LOCATION.lat, CAKE_ROVEN_LOCATION.lng);
        setStatusMessage(
          distance > MAX_GUNTUR_DELIVERY_RADIUS_KM
            ? `GPS captured. ${distance.toFixed(2)} km straight-line from Cake Roven, outside the ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km radius. You can still save this address.`
            : STORE_CONFIG.googlePlaceVerified
              ? `GPS captured. ${distance.toFixed(2)} km straight-line from Cake Roven, within the delivery radius.`
              : `GPS captured (±${Math.round(position.coords.accuracy)} m). ${distance.toFixed(2)} km straight-line from Cake Roven; delivery verification is pending.`
        );
      },
      (error) => {
        setIsLocating(false);
        if (error.code === 1) {
          setStatusMessage("Location permission denied. Please allow GPS access in your browser bar.");
        } else {
          setStatusMessage("Could not retrieve GPS. Search an address or area, or tap the map to place the pin.");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }, [fetchAddressForCoords]);

  // Filter Guntur suggestions based on search
  const filteredSuggestions = useMemo<LocationSuggestion[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const queryTerms = q.split(/[^a-z0-9]+/).filter(Boolean);
    const matchesQuery = (item: { name: string; area: string; city?: string; pincode: string }) => {
      const searchable = `${item.name} ${item.area} ${item.city ?? ""} ${item.pincode}`.toLowerCase();
      return queryTerms.every((term) => searchable.includes(term));
    };
    const gunturSuggestions = GUNTUR_LANDMARKS.filter(
      (item) => !q || matchesQuery({ ...item, city: "Guntur" })
    ).map((item) => ({
      ...item,
      id: `area:${item.name}`,
      street: item.name,
      city: "Guntur",
      source: "area" as const,
    }));
    const indiaSuggestions = INDIA_LOCATION_PRESETS.filter(
      (item) => !q || matchesQuery({ ...item, pincode: item.pincode })
    ).map((item) => ({
      ...item,
      id: `preset:${item.name}`,
      street: item.name,
      city: item.area,
      source: "area" as const,
    }));
    if (!q) return indiaSuggestions.slice(0, 8);
    const normalized = q.replace(/[^a-z0-9]/g, "");
    const gunturMatch = "guntur".startsWith(normalized) || normalized.includes("guntur");
    const localGuntur = gunturMatch ? indiaSuggestions.filter((item) => item.name.toLowerCase().includes("guntur")) : [];
    return [...gunturSuggestions, ...localGuntur, ...indiaSuggestions];
  }, [searchQuery]);

  const handleSearchLocations = async () => {
    const query = searchQuery.trim();
    if (query.length < 3) return;

    searchControllerRef.current?.abort();
    const controller = new AbortController();
    searchControllerRef.current = controller;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 12000);
    setIsSearching(true);
    setIsSearchingLocations(true);
    setHasSearchedLocations(false);
    setRemoteSuggestions([]);
    setSearchError("");
    try {
      const response = await fetch(
        `/api/geocode?action=search&q=${encodeURIComponent(query)}`,
        { signal: controller.signal }
      );
      if (!response.ok) {
        throw new Error(`Location search failed with status ${response.status}`);
      }

      const results = (await response.json()) as NominatimSearchResult[];
      if (controller.signal.aborted) return;
      const suggestions = results.flatMap((result): LocationSuggestion[] => {
        const lat = Number(result.lat);
        const lng = Number(result.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];

        const address = result.address ?? {};
        const city =
          address.city ||
          address.town ||
          address.village ||
          address.municipality ||
          address.county ||
          "";
        const area =
          address.suburb ||
          address.neighbourhood ||
          address.quarter ||
          address.city_district ||
          city ||
          "";
        const street =
          [
            address.road ||
              address.pedestrian ||
              address.residential ||
              address.footway,
            area,
          ]
            .filter(Boolean)
            .join(", ") ||
          result.name ||
          result.display_name.split(",").slice(0, 2).join(", ");

        return [{
          id: `search:${result.place_id}`,
          name: result.name || result.display_name.split(",")[0] || query,
          displayName: result.display_name,
          area: [area, city, address.postcode].filter(Boolean).join(", "),
          street,
          city,
          pincode: address.postcode || "",
          lat,
          lng,
          source: "search",
        }];
      });
      setRemoteSuggestions(suggestions);
      setHasSearchedLocations(true);
    } catch {
      if (controller.signal.aborted && !timedOut) return;
      setSearchError(
        timedOut
          ? "Address search took too long. Choose a nearby result, use GPS, or tap the map and enter the address manually."
          : "Location search is temporarily unavailable. Choose a nearby result, use GPS, or tap the map."
      );
    } finally {
      window.clearTimeout(timeout);
      if (searchControllerRef.current === controller) {
        searchControllerRef.current = null;
        setIsSearchingLocations(false);
      }
    }
  };

  const locationSuggestions = useMemo(() => {
    const combined = [...remoteSuggestions, ...filteredSuggestions];
    const seen = new Set<string>();
    return combined.filter((item) => {
      const locationKey = `${item.name.trim().toLowerCase()}:${Math.round(item.lat * 100000)}:${Math.round(item.lng * 100000)}`;
      if (seen.has(locationKey)) return false;
      seen.add(locationKey);
      return true;
    });
  }, [filteredSuggestions, remoteSuggestions]);

  const handleSelectLocation = (item: LocationSuggestion) => {
    cancelAddressLookup();
    searchControllerRef.current?.abort();
    searchControllerRef.current = null;
    setIsSearchingLocations(false);
    setCoords({ lat: item.lat, lng: item.lng });
    setPinSource(item.source);
    setAddressDetails((prev) => ({
      ...prev,
      street: item.street,
      landmark: item.source === "area" ? `Near ${item.area}` : prev.landmark,
      city: item.city,
      pincode: item.pincode,
    }));
    setSearchQuery("");
    setIsSearching(false);
    setStatusMessage(item.source === "area"
      ? "Area selected. Add your flat or door number below, then confirm the pin."
      : "Address selected. Add your flat or door number below; the saved pin will be used for delivery.");
    flatInputRef.current?.scrollIntoView({ block: "nearest" });
    flatInputRef.current?.focus({ preventScroll: true });
  };

  const handleManualPinChange = useCallback((lat: number, lng: number) => {
    const sameLocation = Math.abs(coords.lat - lat) < 0.00001 && Math.abs(coords.lng - lng) < 0.00001;
    if (!sameLocation) {
      setAddressDetails((prev) => ({ ...prev, street: "", city: "", pincode: "" }));
    }
    setCoords({ lat, lng });
    setPinSource("map");
    setStatusMessage(
      sameLocation
        ? "Pin selected. Looking up the address for this location."
        : "Pin moved. The address and distance are being updated for this map location."
    );
    fetchAddressForCoords(lat, lng);
  }, [coords.lat, coords.lng, fetchAddressForCoords]);

  const continueToAddressDetails = () => {
    setShowAddressDetails(true);
    window.requestAnimationFrame(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => flatInputRef.current?.focus({ preventScroll: true }), 250);
    });
  };

  const handleSubmit = () => {
    if (!hasCustomerPin) {
      setStatusMessage("Set the customer pin with Current GPS, address search, or the interactive map before saving.");
      return;
    }

    if (isOutsideRadius || !deliveryEligibility.isDeliverable) {
      setStatusMessage(
        `This address cannot be delivered to because it is outside Cake Roven's ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km delivery radius.`
      );
      return;
    }

    if (
      !addressDetails.flat.trim() ||
      !addressDetails.street.trim() ||
      !addressDetails.city.trim() ||
      !addressDetails.pincode.trim()
    ) {
      setStatusMessage("Enter your house/flat number, street or area, city, and pincode.");
      return;
    }

    onConfirmAddress({
      tag: addressDetails.tag,
      flat: addressDetails.flat,
      street: addressDetails.street,
      landmark: addressDetails.landmark,
      city: addressDetails.city,
      pincode: addressDetails.pincode,
      latitude: coords.lat,
      longitude: coords.lng,
      accuracyMeters: gpsAccuracyMeters ?? undefined,
      locationSource:
        pinSource === "area"
          ? "area"
          : pinSource === "map"
            ? "map"
            : pinSource === "search"
              ? "search"
              : pinSource === "gps"
                ? "gps"
                : initialAddress?.locationSource,
      isDefault: true,
    });
  };

  // Google Maps Embed URL
  return (
    <div className="flex flex-col h-full min-h-0 bg-[#FAF7F2] overflow-hidden rounded-t-3xl sm:rounded-3xl">
      {/* Top Header */}
      <div className="p-3.5 sm:p-4 bg-white border-b border-[#E8DCB8] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onCancel}
          className="grid min-h-11 min-w-11 place-items-center rounded-xl text-[#7A5E38] hover:bg-[#FAF7F2] transition-colors"
          title="Back to saved addresses"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#2B1D14] truncate">
              Pin Delivery Location
            </h3>
            <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border uppercase shrink-0 ${
              STORE_CONFIG.googlePlaceVerified
                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                : "bg-amber-100 text-amber-900 border-amber-300"
            }`}>
              {`${MAX_GUNTUR_DELIVERY_RADIUS_KM} km radius`}
            </span>
          </div>
          <p className="text-[11px] text-[#7A5E38] truncate">
            {`${MAX_GUNTUR_DELIVERY_RADIUS_KM} km straight-line radius from the Guntur store`}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={isLocating}
          aria-label="Use current GPS location"
          className="flex min-h-11 items-center gap-1 rounded-xl bg-[#FEEBC8] px-3 text-xs font-bold text-[#DD6B20] transition-all active:scale-95 shrink-0"
          title="Use current GPS location"
        >
          <Navigation className={`w-3.5 h-3.5 ${isLocating ? "animate-spin text-[#DD6B20]" : ""}`} />
          <span className="hidden sm:inline">{isLocating ? "Locating…" : "Current GPS"}</span>
        </button>
      </div>

      {/* Search Input Bar for Guntur Localities */}
      {!showAddressDetails && <div className="relative z-[1000] shrink-0 border-b border-[#E8DCB8] bg-white/95 p-3">
        <div className="relative">
          <div className="relative">
            <Search className="w-4 h-4 text-[#9A7B4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                searchControllerRef.current?.abort();
                searchControllerRef.current = null;
                setSearchQuery(e.target.value);
                setRemoteSuggestions([]);
                setSearchError("");
                setIsSearchingLocations(false);
                setHasSearchedLocations(false);
                setIsSearching(e.target.value.length > 0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleSearchLocations();
                }
              }}
              onFocus={() => setIsSearching(true)}
              aria-autocomplete="list"
              aria-controls="delivery-location-suggestions"
              placeholder="Enter an address or area to search..."
              className="min-h-11 w-full pl-9 pr-8 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DCB8] text-base sm:text-xs text-[#2B1D14] placeholder:text-[#9A7B4F] outline-none focus:border-[#DD6B20]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  searchControllerRef.current?.abort();
                  searchControllerRef.current = null;
                  setSearchQuery("");
                  setRemoteSuggestions([]);
                  setSearchError("");
                  setIsSearchingLocations(false);
                  setHasSearchedLocations(false);
                  setIsSearching(false);
                }}
                className="absolute right-1 top-1/2 grid min-h-11 min-w-11 -translate-y-1/2 place-items-center text-xs font-bold text-stone-400"
                aria-label="Clear address search"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => void handleSearchLocations()}
            disabled={searchQuery.trim().length < 3 || isSearchingLocations}
            className="mt-2 min-h-11 w-full rounded-xl bg-[#2B1D14] px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSearchingLocations ? "Searching…" : "Search address"}
          </button>
          <p className="mt-1.5 text-[10px] leading-4 text-[#7A5E38]">
            Search mapped places in Guntur. For an unlisted street or house, use GPS or tap the exact point on the map.
          </p>
        </div>

        {/* Live Search Suggestions Dropdown */}
        {isSearching && (
          <div id="delivery-location-suggestions" role="listbox" className="absolute left-0 right-0 top-full z-[1100] mt-1 max-h-64 overflow-y-auto divide-y divide-[#F5EFE6] rounded-2xl border border-[#E8DCB8] bg-white shadow-[0_18px_40px_rgba(43,29,20,.22)]">
            {!searchQuery.trim() && <p className="px-3.5 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#9A7B4F]">Popular locations across India</p>}
            {searchQuery.trim().length >= 3 && !isSearchingLocations && !searchError && !hasSearchedLocations && (
              <p className="px-3.5 py-2.5 text-[11px] text-[#7A5E38]">
                Choose a nearby suggestion or search the map for this address.
              </p>
            )}
            {locationSuggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected="false"
                onClick={() => handleSelectLocation(item)}
                className="min-h-11 w-full text-left px-3.5 py-2.5 hover:bg-[#FAF7F2] transition-colors flex items-center justify-between"
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-bold text-[#2B1D14]">{item.name}</div>
                  <div className="truncate text-[10px] text-[#7A5E38]">
                    {item.displayName || item.area || item.city || `${item.lat.toFixed(5)}, ${item.lng.toFixed(5)}`}
                    {item.pincode && ` · ${item.pincode}`}
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#DD6B20] bg-[#FEEBC8] px-2 py-0.5 rounded-lg">
                  {item.id.startsWith("preset:") ? "Preset location" : item.source === "area" ? "Approx. area" : "Select pin"}
                </span>
              </button>
            ))}
            {isSearchingLocations && (
              <p className="px-3.5 py-2.5 text-[11px] text-[#7A5E38]" role="status">
                {locationSuggestions.length
                  ? "Searching for exact matches. You can choose a nearby pin now."
                  : "Searching map locations near Guntur…"}
              </p>
            )}
            {searchError && (
              <p className="px-3.5 py-2.5 text-[11px] text-rose-700" role="alert">
                {searchError}
              </p>
            )}
            {hasSearchedLocations && !isSearchingLocations && !searchError && searchQuery.trim().length >= 3 && locationSuggestions.length === 0 && (
              <p className="px-3.5 py-2.5 text-[11px] text-[#7A5E38]">
                No matching places found. Try a street, landmark, or nearby area.
              </p>
            )}
          </div>
        )}
      </div>}

      {/* Interactive map with a draggable customer marker */}
      {!showAddressDetails && <div className="relative h-[220px] sm:h-[260px] lg:h-[280px] flex-none overflow-hidden border-y border-[#E8DCB8] bg-[#F5EFE6] shadow-[inset_0_1px_0_rgba(255,255,255,.7)]">
        <InteractiveDeliveryMap
          position={coords}
          storePosition={CAKE_ROVEN_LOCATION}
          hasCustomerPin={hasCustomerPin}
          onPinChange={handleManualPinChange}
          onMapError={setStatusMessage}
        />
        <div className="absolute top-2 left-2 right-2 z-[500] flex items-center justify-between gap-2 pointer-events-none">
          <div className={`px-3 py-1.5 rounded-xl border shadow-md flex items-center gap-2 backdrop-blur-md ${
            isOutsideRadius ? "bg-rose-50 border-rose-300" : "bg-white/95 border-[#E8DCB8]"
          }`}>
            <div className="relative w-2.5 h-2.5">
              <span className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                isOutsideRadius ? "bg-rose-500" : "bg-emerald-500"
              }`} />
              <span className={`relative block w-2.5 h-2.5 rounded-full ${
                isOutsideRadius ? "bg-rose-600" : "bg-emerald-600"
              }`} />
            </div>
            <span className={`text-[11px] font-bold ${isOutsideRadius ? "text-rose-800" : "text-[#2B1D14]"}`}>
              {hasCustomerPin ? `${distanceKm.toFixed(2)} km away` : "Choose a delivery pin"}
            </span>
          </div>

          <div className={`px-3 py-1.5 rounded-xl border shadow-md text-[11px] font-extrabold flex items-center gap-1 backdrop-blur-md ${
            isOutsideRadius
              ? "bg-rose-900 text-rose-100 border-rose-400"
              : "bg-[#2B1D14]/90 text-amber-300 border-amber-500/30"
          }`}>
            <span>
              {!hasCustomerPin
                ? "Pin required"
                : isOutsideRadius
                  ? `Outside ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km`
                  : "Within radius"}
            </span>
          </div>
        </div>
      </div>}

      {!showAddressDetails && <div className="flex items-center justify-between gap-3 border-b border-[#E8DCB8] bg-white px-3 py-2 text-[10px] font-semibold text-[#7A5E38]">
        <span className="min-w-0">{hasCustomerPin ? "Tap the orange pin to look up its address, or drag it to move it" : "Click anywhere on the map to place your delivery pin"}</span>
        {showAddressDetails ? (
          <button type="button" onClick={() => setShowAddressDetails(false)} className="min-h-8 shrink-0 rounded-lg bg-[#FEEBC8] px-2.5 font-bold text-[#9B4F21]">
            Change pin
          </button>
        ) : (
          <span className="hidden shrink-0 text-[#A88962] sm:inline">Dashed ring = {STORE_CONFIG.deliveryRadiusKm} km delivery area</span>
        )}
      </div>}

      {!showAddressDetails && !hasCustomerPin && (
        <div className="flex items-center justify-between gap-3 border-b border-[#E8DCB8] bg-[#fffaf3] px-3 py-2.5 text-[11px] text-[#783C2D]">
          <span className="min-w-0">The black marker is Cake Roven. Choose your doorstep location to continue.</span>
          <button type="button" onClick={handleDetectGPS} disabled={isLocating} className="min-h-10 shrink-0 rounded-xl bg-[#DD6B20] px-3 text-[10px] font-bold text-white disabled:opacity-60">
            {isLocating ? "Locating…" : "Use GPS"}
          </button>
        </div>
      )}

      {!showAddressDetails && hasCustomerPin && (
        <div className="border-b border-[#E8DCB8] bg-[#fffaf3] p-3">
          <button
            type="button"
            onClick={continueToAddressDetails}
            className="min-h-11 w-full rounded-xl bg-[#DD6B20] px-4 text-xs font-extrabold text-white shadow-warm transition hover:bg-[#C05621]"
          >
            Continue to enter address details
          </button>
        </div>
      )}

      {showAddressDetails && (
        <div className="flex items-center justify-between gap-3 border-b border-[#E8DCB8] bg-white px-3 py-3">
          <div>
            <p className="text-xs font-bold text-[#2B1D14]">Step 2 of 2 · Enter address details</p>
            <p className="mt-0.5 text-[10px] text-[#7A5E38]">Add your house, street, landmark and PIN code.</p>
          </div>
          <button type="button" onClick={() => setShowAddressDetails(false)} className="min-h-10 shrink-0 rounded-xl border border-[#D7B37C] bg-[#FFF8ED] px-3 text-[10px] font-bold text-[#9B4F21]">
            Change pin
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {showAddressDetails && (
        <>
        <div className="mx-3 my-2 flex items-center gap-3 rounded-xl border border-[#E8DCB8] bg-white p-3" aria-label="Distance from Cake Roven and delivery radius">
          <svg viewBox="0 0 64 64" className="h-12 w-12 shrink-0" role="img" aria-label="7 kilometre delivery-radius illustration">
            <circle cx="32" cy="32" r="28" fill="#DD6B20" fillOpacity=".13" stroke="#DD6B20" strokeOpacity=".65" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="4" fill="#783C2D" />
          </svg>
          <div className="min-w-0 text-[11px] leading-5 text-[#783C2D]">
            <strong className="block">{hasCustomerPin ? `${distanceKm.toFixed(2)} km from Cake Roven` : "Choose your exact delivery point"}</strong>
            <span>Delivery radius: {MAX_GUNTUR_DELIVERY_RADIUS_KM} km.</span>{" "}
            <span>We currently deliver only within Guntur.</span>
            <span className="block truncate font-mono text-[10px] text-stone-500">
              {pinSource === "area"
                ? "Approximate area pin"
                : pinSource === "search"
                  ? "Search result pin (confirm on map)"
                : pinSource === "gps"
                  ? "GPS pin"
                  : pinSource === "map"
                    ? "Moved map pin"
                    : pinSource === "saved"
                      ? "Saved pin"
                      : "Customer pin not set"}
              {hasCustomerPin && ` · ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`}
            </span>
          </div>
        </div>

        {!deliveryEligibility.isDeliverable && (
          <div
            className={`mx-3 mb-2 p-3 rounded-xl border flex items-start gap-2.5 ${
              isOutsideRadius
                ? "bg-rose-50 border-rose-300 text-rose-900"
                : "bg-amber-50 border-amber-300 text-amber-900"
            }`}
            role="status"
            aria-live="polite"
          >
            <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${isOutsideRadius ? "text-rose-600" : "text-amber-600"}`} />
            <p className="text-[11px] leading-relaxed">{deliveryStatusMessage}</p>
          </div>
        )}

        {statusMessage && (
          <div className="mx-3 mb-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-1.5" role="status" aria-live="polite">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

      <div ref={detailsRef} className="p-3 sm:p-4 space-y-3 scroll-mt-2">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h4 className="text-xs font-serif font-bold text-[#2B1D14]">
              Confirm Door &amp; Building Details
            </h4>
            <p className="text-[10px] text-[#7A5E38] truncate">
              {reverseGeocoding
                ? "Looking up street details…"
                : [addressDetails.street, addressDetails.city, addressDetails.pincode]
                    .filter(Boolean)
                    .join(", ") || "Confirm the address details below"}
            </p>
          </div>

          {/* Tag Selector */}
          <div className="grid w-full grid-cols-4 gap-1 sm:w-auto sm:min-w-[248px] sm:shrink-0">
            {(["Home", "Work", "Friends", "Other"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setAddressDetails((prev) => ({ ...prev, tag: t }))}
                className={`min-h-11 min-w-0 rounded-lg px-1.5 text-[10px] font-bold transition-all border sm:px-2 ${
                  addressDetails.tag === t
                    ? "bg-[#2B1D14] text-white border-[#2B1D14]"
                    : "bg-[#FAF7F2] text-[#7A5E38] border-[#E8DCB8]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            ref={flatInputRef}
            type="text"
            required
            placeholder="House / Flat / Door No (e.g. Flat 302, 2nd Floor) *"
            value={addressDetails.flat}
            onChange={(e) =>
              setAddressDetails((prev) => ({ ...prev, flat: e.target.value }))
            }
            className="min-h-11 text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] text-[#2B1D14] outline-none focus:border-[#DD6B20]"
          />
          <input
            type="text"
            required
            placeholder="Street / Area *"
            value={addressDetails.street}
            onChange={(e) => {
              cancelAddressLookup();
              setAddressDetails((prev) => ({ ...prev, street: e.target.value }));
            }}
            className="min-h-11 text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] text-[#2B1D14] outline-none focus:border-[#DD6B20]"
          />
          <input
            type="text"
            placeholder="Landmark (e.g. Opp. City Hospital / Near Post Office)"
            value={addressDetails.landmark}
            onChange={(e) => {
              cancelAddressLookup();
              setAddressDetails((prev) => ({ ...prev, landmark: e.target.value }));
            }}
            className="min-h-11 text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] text-[#2B1D14] outline-none focus:border-[#DD6B20]"
          />
          <input
            type="text"
            required
            placeholder="City *"
            value={addressDetails.city}
            onChange={(e) => {
              cancelAddressLookup();
              setAddressDetails((prev) => ({ ...prev, city: e.target.value }));
            }}
            className="min-h-11 text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] text-[#2B1D14] outline-none focus:border-[#DD6B20]"
          />
          <input
            type="text"
            required
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="6-digit PIN code *"
            value={addressDetails.pincode}
            onChange={(e) => {
              cancelAddressLookup();
              setAddressDetails((prev) => ({
                ...prev,
                pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
              }));
            }}
            className="min-h-11 text-base sm:text-xs p-2.5 rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] text-[#2B1D14] outline-none focus:border-[#DD6B20]"
          />
        </div>

      </div>
        </>
        )}
      </div>
      </div>
      <div className="flex items-center gap-2 border-t border-[#E8DCB8] bg-white p-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] shrink-0">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 px-4 py-2.5 rounded-xl border border-[#E8DCB8] text-xs font-bold text-[#7A5E38] hover:bg-[#FAF7F2] transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSaveAddress}
          className={`min-h-11 flex-1 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-warm transition-all ${
            canSaveAddress
              ? "bg-[#DD6B20] hover:bg-[#C05621] active:scale-95"
              : "bg-stone-300 cursor-not-allowed opacity-80"
          }`}
        >
          {canSaveAddress ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Save Address</span>
            </>
          ) : (
            <span>
              {!hasCustomerPin
                ? "Set Customer Pin First"
                : isOutsideRadius || !deliveryEligibility.isDeliverable
                  ? `Cannot deliver beyond ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km`
                  : "Complete Address Details"}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
