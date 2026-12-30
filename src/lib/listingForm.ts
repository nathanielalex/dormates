import { PropertyData } from "@/types/property";
import { DEFAULT_CURRENCY } from "@/lib/currency";

export type ListingFormData = Omit<
  PropertyData,
  "id" | "createdAt" | "ownerId" | "ratings"
>;

export const COORDINATE_INPUT_PATTERN = /^\s*-?\d*(\.\d*)?\s*$/;

export type DateLike = string | Date | { toDate: () => Date };

const hasToDate = (value: unknown): value is { toDate: () => Date } =>
  typeof value === "object" &&
  value !== null &&
  "toDate" in value &&
  typeof (value as { toDate?: unknown }).toDate === "function";

const normalizeMoveInDate = (date?: DateLike): Date => {
  if (!date) return new Date();
  const parsed = hasToDate(date) ? date.toDate() : new Date(date);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

/** Formats a Date, ISO string, or Firestore Timestamp-like object for an HTML date input (YYYY-MM-DD). */
export const formatDateForInput = (date?: DateLike): string => {
  if (!date) {
    return new Date().toISOString().split("T")[0];
  }

  const d = hasToDate(date) ? date.toDate() : new Date(date);

  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().split("T")[0];
  }

  return d.toISOString().split("T")[0];
};

/** Builds initial ListingFormData from an optional existing property while cloning mutable arrays. */
export const buildInitialFormData = (
  initialData?: PropertyData
): ListingFormData => ({
  title: initialData?.title || "",
  description: initialData?.description || "",
  address: {
    street: initialData?.address?.street || "",
    city: initialData?.address?.city || "",
    postalCode: initialData?.address?.postalCode || "",
  },
  rent: {
    amount: initialData?.rent?.amount || 0,
    currency: initialData?.rent?.currency || DEFAULT_CURRENCY,
    period: initialData?.rent?.period || "monthly",
  },
  propertyType: initialData?.propertyType || "Apartment",
  totalRooms: initialData?.totalRooms || 1,
  totalBathrooms: initialData?.totalBathrooms || 1,
  size: initialData?.size || 0,
  maxOccupancy: initialData?.maxOccupancy || 1,
  amenities: [...(initialData?.amenities || [])],
  photos: [...(initialData?.photos || [])],
  leaseTerms: {
    minDuration: initialData?.leaseTerms?.minDuration || 6,
    moveInDate: normalizeMoveInDate(initialData?.leaseTerms?.moveInDate),
    cancellationPolicy: initialData?.leaseTerms?.cancellationPolicy || "",
    deposit: initialData?.leaseTerms?.deposit || 0,
  },
  rules: {
    smokingAllowed: initialData?.rules?.smokingAllowed ?? false,
    petsAllowed: initialData?.rules?.petsAllowed ?? false,
  },
  utilitiesIncluded: [...(initialData?.utilitiesIncluded || [])],
  isAvailable: initialData?.isAvailable ?? true,
  geoLocation: {
    type: "Point",
    coordinates: [
      initialData?.geoLocation?.coordinates?.[0] ?? 0,
      initialData?.geoLocation?.coordinates?.[1] ?? 0,
    ] as [number, number],
  },
});

export interface ListingValidationInput {
  existingPhotos: string[];
  newPhotoCount: number;
  longitudeInput: string;
  latitudeInput: string;
}

export type ListingValidationResult =
  | { ok: true; coordinates: [number, number] }
  | { ok: false; error: string };

/** Validates photo presence (existing or newly uploaded) and GeoJSON [longitude, latitude] bounds. */
export const validateListingSubmission = (
  input: ListingValidationInput
): ListingValidationResult => {
  if (input.existingPhotos.length + input.newPhotoCount === 0) {
    return { ok: false, error: "Please upload at least one photo." };
  }

  const trimmedLon = input.longitudeInput.trim();
  const parsedLongitude = trimmedLon === "" ? Number.NaN : Number(trimmedLon);
  if (
    !Number.isFinite(parsedLongitude) ||
    parsedLongitude < -180 ||
    parsedLongitude > 180
  ) {
    return {
      ok: false,
      error: "Please enter a valid longitude between -180 and 180.",
    };
  }

  const trimmedLat = input.latitudeInput.trim();
  const parsedLatitude = trimmedLat === "" ? Number.NaN : Number(trimmedLat);
  if (
    !Number.isFinite(parsedLatitude) ||
    parsedLatitude < -90 ||
    parsedLatitude > 90
  ) {
    return {
      ok: false,
      error: "Please enter a valid latitude between -90 and 90.",
    };
  }

  return { ok: true, coordinates: [parsedLongitude, parsedLatitude] };
};
