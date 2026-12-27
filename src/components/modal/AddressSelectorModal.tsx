"use client";

import React, { useState } from "react";
import { normalizeSavedAddress, useUserStore } from "@/store/user-store";
import { SavedAddress } from "@/types/cafe";
import {
  GoogleMapLocationPicker,
  CAKE_ROVEN_LOCATION,
  calculateDistanceKm,
  isWithinGunturCity,
  MAX_GUNTUR_DELIVERY_RADIUS_KM,
} from "@/components/maps/GoogleMapLocationPicker";
import { isWithinDeliveryRadius } from "@/lib/delivery-coverage";
import { STORE_CONFIG } from "@/store/store-config";
import {
  X,
  MapPin,
  Home,
  Briefcase,
  Users,
  Plus,
  Check,
  Navigation,
  Trash2,
  Compass,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

interface AddressSelectorModalProps {
  onClose: () => void;
  addressToEdit?: SavedAddress;
}

export function AddressSelectorModal({ onClose, addressToEdit }: AddressSelectorModalProps) {
  const {
    savedAddresses,
    selectedAddressId,
    setSelectedAddress,
    addAddress,
    updateAddress,
    deleteAddress,
  } = useUserStore();

  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [editingAddress, setEditingAddress] = useState<SavedAddress | undefined>(addressToEdit);
  const [initialCoords, setInitialCoords] = useState<{ lat: number; lng: number }>(addressToEdit?.latitude != null && addressToEdit.longitude != null ? { lat: addressToEdit.latitude, lng: addressToEdit.longitude } : CAKE_ROVEN_LOCATION);
  const [statusMessage, setStatusMessage] = useState("");

  const handleOpenMapWithGPS = () => {
    setEditingAddress(undefined);
    if (!navigator.geolocation) {
      setInitialCoords(CAKE_ROVEN_LOCATION);
      setStatusMessage("GPS is not supported in this browser. Search for an area to set an approximate pin.");
      setViewMode("map");
      return;
    }
    setStatusMessage("Acquiring exact GPS location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setInitialCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setViewMode("map");
        setStatusMessage("");
      },
      (error) => {
        setInitialCoords(CAKE_ROVEN_LOCATION);
        setStatusMessage(
          error.code === 1
            ? "Location permission denied. Allow GPS access or search for an area to set an approximate pin."
            : "Could not retrieve GPS. Try Current GPS again or search for an area pin."
        );
        setViewMode("map");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSelect = (addr: SavedAddress) => {
    const normalized = normalizeSavedAddress(addr);
    if (
      normalized.latitude == null ||
      normalized.longitude == null
    ) {
      alert("Please edit this address and set its customer pin before selecting it.");
      return;
    }
    setSelectedAddress(normalized.id);
    onClose();
  };

  const handleConfirmFromMap = (addressData: Omit<SavedAddress, "id">) => {
    if (editingAddress) updateAddress(editingAddress.id, addressData);
    else addAddress(addressData);
    setEditingAddress(undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />

      <div className={`relative z-10 bg-[#FAF7F2] w-full max-w-lg max-h-[90vh] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-floating border border-[#E8DCB8] ${
        viewMode === "map" ? "h-[88dvh] sm:h-[88vh] sm:max-h-[760px] sm:max-w-3xl" : ""
      }`}>
        {/* If in Map Mode: render GoogleMapLocationPicker */}
        {viewMode === "map" ? (
          <GoogleMapLocationPicker
            initialLocation={initialCoords}
            initialAddress={editingAddress}
            initialStatusMessage={statusMessage}
            onConfirmAddress={handleConfirmFromMap}
            onCancel={() => setViewMode("list")}
          />
        ) : (
          <>
            {/* Header */}
            <div className="relative overflow-hidden p-4 sm:p-5 bg-gradient-to-br from-[#3a251b] via-[#2B1D14] to-[#211610] text-white border-b border-[#4b3327] flex items-start justify-between gap-3">
              <span className="pointer-events-none absolute -right-10 -top-16 h-36 w-36 rounded-full border border-[#e5bf7e]/20" />
              <div className="relative flex min-w-0 items-start gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#f6d898] bg-gradient-to-br from-[#ffe7ad] to-[#dcae62] text-[#783C2D] shadow-[0_6px_14px_rgba(0,0,0,.2)]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#e5bf7e]">Cake Roven · Guntur</p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <h3 className="font-serif text-[1.15rem] font-bold leading-tight text-white">
                      Choose Delivery Address
                    </h3>
                  </div>
                  <span className={`mt-2 inline-flex text-[9px] font-extrabold px-2 py-1 rounded-full border ${
                      STORE_CONFIG.googlePlaceVerified
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-amber-100 text-amber-900 border-amber-300"
                    }`}>
                      {STORE_CONFIG.googlePlaceVerified
                        ? `${MAX_GUNTUR_DELIVERY_RADIUS_KM} km radius`
                        : "Coverage pending"}
                  </span>
                  <span className="mt-2 text-[10px] leading-4 text-[#ead9c4] block">
                    Set a live map pin to check delivery distance in Guntur.
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="relative grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Strict Notice Banner */}
            <div className="bg-[#fff7eb] px-4 py-3 border-b border-[#ead7b8] flex items-start gap-2 text-[10px] leading-4 text-[#783C2D] font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#DD6B20] shrink-0" />
              <span>We currently deliver only within {STORE_CONFIG.deliveryRadiusKm} km of Cake Roven in Guntur. Checkout verifies the live map pin.</span>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
              {/* Primary Google Maps Interactive Action Card */}
              <div className="space-y-2">
                <button
                  onClick={handleOpenMapWithGPS}
                  className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#fffaf3] via-white to-[#fff4e3] border border-[#e5b26e] hover:border-[#c96a2b] text-left transition-all group shadow-[0_10px_24px_-18px_rgba(120,60,45,.8)] active:scale-[0.99]"
                >
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#e9822f] to-[#c4511c] text-white shadow-[0_6px_12px_rgba(180,75,20,.28)] transition-transform group-hover:scale-105">
                    <Navigation className="w-5 h-5 group-hover:rotate-45 transition-transform" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-[#2B1D14]">
                      <span>Use current location</span>
                      <span className="bg-[#2B1D14] text-[#f5d59d] text-[8px] px-1.5 py-1 rounded-full font-extrabold uppercase tracking-wide">
                        Recommended
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7A5E38] truncate mt-0.5">
                      Use GPS or search an area to set your exact delivery pin.
                    </p>
                  </div>
                </button>

                {statusMessage && (
                  <p className="text-[11px] font-semibold text-[#DD6B20] bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 animate-pulse">
                    {statusMessage}
                  </p>
                )}
              </div>

              {/* Saved Addresses List */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#9A7B4F] uppercase tracking-wider block">
                    Saved Addresses ({savedAddresses.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddress(undefined);
                      setInitialCoords(CAKE_ROVEN_LOCATION);
                      setStatusMessage("");
                      setViewMode("map");
                    }}
                    className="flex min-h-11 items-center gap-1 text-[11px] font-bold text-[#DD6B20] hover:underline"
                  >
                    <Compass className="w-3 h-3" />
                    <span>Open Location Map</span>
                  </button>
                </div>

                {savedAddresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  const eligibility = isWithinGunturCity(addr.latitude, addr.longitude, addr.city, addr.pincode);
                  const hasPin =
                    addr.latitude != null &&
                    addr.longitude != null &&
                    Number.isFinite(addr.latitude) &&
                    Number.isFinite(addr.longitude) &&
                    Math.abs(addr.latitude) <= 90 &&
                    Math.abs(addr.longitude) <= 180;
                  const distanceKm = hasPin && addr.latitude != null && addr.longitude != null
                    ? calculateDistanceKm(
                        addr.latitude,
                        addr.longitude,
                        CAKE_ROVEN_LOCATION.lat,
                        CAKE_ROVEN_LOCATION.lng
                      )
                    : null;
                  const isOutsideRadius =
                    distanceKm != null &&
                    !isWithinDeliveryRadius(distanceKm, MAX_GUNTUR_DELIVERY_RADIUS_KM);
                  const isCoveragePending =
                    hasPin && !isOutsideRadius && !STORE_CONFIG.googlePlaceVerified;
                  const hasDeliveryIssue =
                    isOutsideRadius ||
                    isCoveragePending ||
                    (STORE_CONFIG.googlePlaceVerified && !eligibility.isDeliverable);

                  const TagIcon =
                    addr.tag === "Home"
                      ? Home
                      : addr.tag === "Work"
                      ? Briefcase
                      : Users;

                  return (
                    <div
                      key={addr.id}
                      onClick={() => handleSelect(addr)}
                      className={`flex items-start justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        isOutsideRadius || (STORE_CONFIG.googlePlaceVerified && !eligibility.isDeliverable)
                          ? "bg-rose-50/50 border-rose-200 opacity-80"
                          : isCoveragePending
                          ? "bg-amber-50/60 border-amber-200"
                          : isSelected
                          ? "bg-[#FEEBC8]/30 border-[#DD6B20] shadow-xs"
                          : "bg-white border-[#E8DCB8] hover:border-[#B89B6C]"
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isOutsideRadius || (STORE_CONFIG.googlePlaceVerified && !eligibility.isDeliverable)
                              ? "bg-rose-100 text-rose-600"
                              : isCoveragePending
                              ? "bg-amber-100 text-amber-700"
                              : isSelected
                              ? "bg-[#DD6B20] text-white"
                              : "bg-[#F5EFE6] text-[#7A5E38]"
                          }`}
                        >
                          <TagIcon className="w-4 h-4" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <strong className="text-xs font-bold text-[#2B1D14]">
                              {addr.tag}
                            </strong>
                            {addr.isDefault && (
                              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                Default
                              </span>
                            )}
                            {addr.locationSource && (
                              <span className="text-[9px] font-semibold text-[#7A5E38] bg-[#F5EFE6] px-1.5 py-0.5 rounded">
                                {addr.locationSource === "area"
                                  ? "Approx. area pin"
                                  : addr.locationSource === "map"
                                    ? "Moved map pin"
                                    : addr.locationSource === "search"
                                      ? "Search result pin"
                                      : "GPS pin"}
                              </span>
                            )}
                            {hasDeliveryIssue && (
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 ${
                                isOutsideRadius || (STORE_CONFIG.googlePlaceVerified && !eligibility.isDeliverable)
                                  ? "text-rose-700 bg-rose-100 border-rose-300"
                                  : "text-amber-800 bg-amber-100 border-amber-300"
                              }`}>
                                <AlertTriangle className="w-2.5 h-2.5" />
                                {isOutsideRadius
                                  ? `Outside ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km`
                                  : !hasPin
                                    ? "Pin required"
                                    : STORE_CONFIG.googlePlaceVerified
                                      ? "Check address"
                                      : "Coverage pending"}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#5C4326] line-clamp-1">
                            {addr.flat}, {addr.street}
                          </p>
                          {addr.landmark && (
                            <p className="text-[10px] text-[#9A7B4F] line-clamp-1">
                              Near {addr.landmark}
                            </p>
                          )}
                          {distanceKm != null && (
                            <p className={`text-[10px] font-semibold pt-0.5 ${
                              isOutsideRadius
                                ? "text-rose-700"
                                : isCoveragePending
                                  ? "text-amber-800"
                                  : "text-emerald-700"
                            }`}>
                              {distanceKm.toFixed(2)} km straight-line from Cake Roven
                              {isOutsideRadius
                                ? ` · no delivery (over ${MAX_GUNTUR_DELIVERY_RADIUS_KM} km)`
                                : isCoveragePending
                                  ? " · delivery verification pending"
                                  : STORE_CONFIG.googlePlaceVerified && eligibility.isDeliverable
                                    ? " · within service radius"
                                    : ""}
                            </p>
                          )}
                          {!hasPin && (
                            <p className="text-[10px] text-rose-600 font-semibold pt-0.5">
                              Set a customer pin before selecting this address.
                            </p>
                          )}
                          {hasPin && STORE_CONFIG.googlePlaceVerified && !eligibility.isDeliverable && !isOutsideRadius && (
                            <p className="text-[10px] text-rose-600 font-semibold pt-0.5">
                              {eligibility.reason || "Delivery is unavailable for this address."}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingAddress(addr);
                            setInitialCoords({ lat: addr.latitude ?? CAKE_ROVEN_LOCATION.lat, lng: addr.longitude ?? CAKE_ROVEN_LOCATION.lng });
                            setStatusMessage("");
                            setViewMode("map");
                          }}
                          className="min-h-11 rounded-lg border border-[#d7b37c] bg-white px-2.5 text-[10px] font-bold text-[#9b4f21] transition hover:bg-[#fff3df]"
                        >
                          Edit
                        </button>
                        {savedAddresses.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteAddress(addr.id);
                            }}
                            className="grid min-h-11 min-w-11 place-items-center text-stone-300 transition-colors hover:text-rose-600"
                            title="Delete address"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected
                              ? "border-[#DD6B20] bg-[#DD6B20] text-white"
                              : "border-[#D4C29A]"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add New Delivery Address on Google Maps Button */}
              <button
                type="button"
                onClick={() => {
                  setEditingAddress(undefined);
                  setInitialCoords(CAKE_ROVEN_LOCATION);
                  setStatusMessage("");
                  setViewMode("map");
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#d7b37c] bg-gradient-to-r from-[#fffaf2] to-[#fff3df] p-3.5 text-xs font-bold text-[#9b4f21] shadow-[0_8px_20px_-18px_rgba(120,60,45,.8)] transition-all hover:border-[#c96a2b] hover:shadow-md active:scale-[0.99]"
              >
                <Plus className="w-4 h-4" />
                <span>Add a new delivery location</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
