export type CustomerAddressLike = {
  flat?: unknown;
  street?: unknown;
  landmark?: unknown;
  city?: unknown;
  pincode?: unknown;
  latitude?: unknown;
  longitude?: unknown;
};

function part(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function coordinate(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/** Addresses are the same when their normalized text matches or their map pins are nearby. */
export function isSameCustomerAddress(left: CustomerAddressLike, right: CustomerAddressLike) {
  const textMatches = ["flat", "street", "landmark", "city", "pincode"].every((key) =>
    part(left[key as keyof CustomerAddressLike]) === part(right[key as keyof CustomerAddressLike]),
  );
  if (textMatches) return true;

  const leftLatitude = coordinate(left.latitude);
  const leftLongitude = coordinate(left.longitude);
  const rightLatitude = coordinate(right.latitude);
  const rightLongitude = coordinate(right.longitude);
  if (leftLatitude === null || leftLongitude === null || rightLatitude === null || rightLongitude === null) return false;

  return Math.abs(leftLatitude - rightLatitude) <= 0.00015 && Math.abs(leftLongitude - rightLongitude) <= 0.00015;
}

export function dedupeCustomerAddresses<T extends CustomerAddressLike & { id?: string; isDefault?: boolean; is_default?: boolean }>(addresses: T[]) {
  const kept: T[] = [];
  const duplicates: T[] = [];
  for (const address of addresses) {
    const existingIndex = kept.findIndex((candidate) => isSameCustomerAddress(candidate, address));
    if (existingIndex === -1) {
      kept.push(address);
      continue;
    }

    const existing = kept[existingIndex];
    const existingDefault = Boolean(existing.isDefault ?? existing.is_default);
    const addressDefault = Boolean(address.isDefault ?? address.is_default);
    if (addressDefault && !existingDefault) {
      kept[existingIndex] = address;
      duplicates.push(existing);
    } else {
      duplicates.push(address);
    }
  }
  return { kept, duplicates };
}
