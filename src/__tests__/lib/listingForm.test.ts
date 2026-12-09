import { describe, it, expect } from "vitest";
import {
  buildInitialFormData,
  formatDateForInput,
  validateListingSubmission,
} from "@/lib/listingForm";
import { PropertyData } from "@/types/property";

describe("formatDateForInput", () => {
  it("formats a Date instance as YYYY-MM-DD", () => {
    expect(formatDateForInput(new Date("2026-08-15T10:30:00.000Z"))).toBe(
      "2026-08-15"
    );
  });

  it("formats an ISO date string as YYYY-MM-DD", () => {
    expect(formatDateForInput("2026-09-01T00:00:00.000Z")).toBe("2026-09-01");
  });

  it("formats a Firestore Timestamp-like object with toDate()", () => {
    const timestampLike = {
      toDate: () => new Date("2026-11-20T12:00:00.000Z"),
    };
    expect(formatDateForInput(timestampLike)).toBe("2026-11-20");
  });

  it("falls back to today's YYYY-MM-DD when undefined or invalid", () => {
    const today = new Date().toISOString().split("T")[0];
    expect(formatDateForInput(undefined)).toBe(today);
    expect(formatDateForInput("not-a-valid-date")).toBe(today);
  });
});

describe("buildInitialFormData", () => {
  it("returns sensible defaults when initialData is omitted", () => {
    const result = buildInitialFormData();

    expect(result.title).toBe("");
    expect(result.propertyType).toBe("Apartment");
    expect(result.rent).toEqual({
      amount: 0,
      currency: "USD",
      period: "monthly",
    });
    expect(result.photos).toEqual([]);
    expect(result.amenities).toEqual([]);
    expect(result.utilitiesIncluded).toEqual([]);
    expect(result.isAvailable).toBe(true);
    expect(result.geoLocation).toEqual({
      type: "Point",
      coordinates: [0, 0],
    });
    expect(result.leaseTerms.moveInDate).toBeInstanceOf(Date);
  });

  it("populates fields from PropertyData, preserves [lon, lat] order, and clones arrays", () => {
    const timestampMoveIn = {
      toDate: () => new Date("2026-10-01T00:00:00.000Z"),
    };
    const existing: PropertyData = {
      ownerId: "owner-1",
      title: "Cozy Studio",
      description: "Near campus",
      address: {
        street: "123 Campus Rd",
        city: "Tangerang",
        postalCode: "15310",
      },
      propertyType: "Studio",
      totalRooms: 1,
      totalBathrooms: 1,
      size: 32,
      maxOccupancy: 2,
      rent: { amount: 550, currency: "USD", period: "monthly" },
      amenities: ["WiFi", "AC"],
      photos: ["https://example.com/photo-1.jpg"],
      leaseTerms: {
        minDuration: 12,
        moveInDate: timestampMoveIn as unknown as Date,
        cancellationPolicy: "30 days notice",
        deposit: 550,
      },
      rules: { smokingAllowed: false, petsAllowed: true },
      utilitiesIncluded: ["Water"],
      isAvailable: false,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      geoLocation: {
        type: "Point",
        coordinates: [106.645, -6.224],
      },
    };

    const result = buildInitialFormData(existing);

    expect(result.title).toBe("Cozy Studio");
    expect(result.photos).toEqual(["https://example.com/photo-1.jpg"]);
    expect(result.photos).not.toBe(existing.photos);
    expect(result.amenities).toEqual(["WiFi", "AC"]);
    expect(result.amenities).not.toBe(existing.amenities);
    expect(result.utilitiesIncluded).toEqual(["Water"]);
    expect(result.utilitiesIncluded).not.toBe(existing.utilitiesIncluded);
    expect(result.geoLocation.coordinates).toEqual([106.645, -6.224]);
    expect(result.leaseTerms.moveInDate).toEqual(
      new Date("2026-10-01T00:00:00.000Z")
    );
    expect(result.isAvailable).toBe(false);
    expect(result.rules).toEqual({ smokingAllowed: false, petsAllowed: true });
  });
});

describe("validateListingSubmission", () => {
  it("rejects when there are neither existing photos nor new photos", () => {
    expect(
      validateListingSubmission({
        existingPhotos: [],
        newPhotoCount: 0,
        longitudeInput: "106.645",
        latitudeInput: "-6.224",
      })
    ).toEqual({
      ok: false,
      error: "Please upload at least one photo.",
    });
  });

  it("accepts editing an existing listing with saved photos and no new uploads", () => {
    expect(
      validateListingSubmission({
        existingPhotos: ["https://example.com/saved.jpg"],
        newPhotoCount: 0,
        longitudeInput: "106.645",
        latitudeInput: "-6.224",
      })
    ).toEqual({
      ok: true,
      coordinates: [106.645, -6.224],
    });
  });

  it("accepts creating a listing with new photos and no existing photos", () => {
    expect(
      validateListingSubmission({
        existingPhotos: [],
        newPhotoCount: 2,
        longitudeInput: "-118.2437",
        latitudeInput: "34.0522",
      })
    ).toEqual({
      ok: true,
      coordinates: [-118.2437, 34.0522],
    });
  });

  it("accepts when both existing and new photos are present", () => {
    expect(
      validateListingSubmission({
        existingPhotos: ["https://example.com/saved.jpg"],
        newPhotoCount: 1,
        longitudeInput: " 106.5 ",
        latitudeInput: " -6.2 ",
      })
    ).toEqual({
      ok: true,
      coordinates: [106.5, -6.2],
    });
  });

  it("rejects empty, non-numeric, trailing-junk, and out-of-range longitudes", () => {
    const base = {
      existingPhotos: ["https://example.com/saved.jpg"],
      newPhotoCount: 0,
      latitudeInput: "0",
    };

    for (const badLon of ["", "   ", "abc", "12abc", "-180.01", "180.01"]) {
      expect(
        validateListingSubmission({ ...base, longitudeInput: badLon })
      ).toEqual({
        ok: false,
        error: "Please enter a valid longitude between -180 and 180.",
      });
    }
  });

  it("rejects empty, non-numeric, trailing-junk, and out-of-range latitudes", () => {
    const base = {
      existingPhotos: ["https://example.com/saved.jpg"],
      newPhotoCount: 0,
      longitudeInput: "0",
    };

    for (const badLat of ["", "   ", "xyz", "45px", "-90.01", "90.01"]) {
      expect(
        validateListingSubmission({ ...base, latitudeInput: badLat })
      ).toEqual({
        ok: false,
        error: "Please enter a valid latitude between -90 and 90.",
      });
    }
  });

  it("accepts boundary coordinate values [-180, -90] and [180, 90]", () => {
    expect(
      validateListingSubmission({
        existingPhotos: ["https://example.com/saved.jpg"],
        newPhotoCount: 0,
        longitudeInput: "-180",
        latitudeInput: "-90",
      })
    ).toEqual({ ok: true, coordinates: [-180, -90] });

    expect(
      validateListingSubmission({
        existingPhotos: ["https://example.com/saved.jpg"],
        newPhotoCount: 0,
        longitudeInput: "180",
        latitudeInput: "90",
      })
    ).toEqual({ ok: true, coordinates: [180, 90] });
  });
});
