import { describe, expect, it } from "vitest";
import {
  buildGroupInvitePath,
  buildHousingSearchUrl,
  filterAndSortProperties,
} from "@/lib/search";
import type { Property } from "@/types/property";

function makeProperty(overrides: Partial<Property> & { id: string }): Property {
  return {
    ownerId: "owner-1",
    title: "Cozy Studio",
    description: "Nice place",
    address: {
      street: "123 Main St",
      city: "Jakarta",
      postalCode: "12345",
    },
    propertyType: "apartment",
    totalRooms: 1,
    totalBathrooms: 1,
    size: 30,
    maxOccupancy: 2,
    rent: {
      amount: 3000000,
      currency: "IDR",
      period: "monthly",
    },
    amenities: [],
    photos: [],
    leaseTerms: {
      minDuration: 6,
      moveInDate: new Date("2025-01-01"),
      cancellationPolicy: "Flexible",
      deposit: 3000000,
    },
    rules: {
      smokingAllowed: false,
      petsAllowed: false,
    },
    utilitiesIncluded: [],
    isAvailable: true,
    createdAt: new Date("2025-01-01T00:00:00Z"),
    geoLocation: {
      type: "Point",
      coordinates: [106.8, -6.2],
    },
    ...overrides,
  };
}

describe("lib/search", () => {
  describe("buildHousingSearchUrl", () => {
    it("returns base search route when query is empty or whitespace", () => {
      expect(buildHousingSearchUrl("")).toBe("/housing/search");
      expect(buildHousingSearchUrl("   \t  ")).toBe("/housing/search");
    });

    it("trims and URI-encodes non-empty queries", () => {
      expect(buildHousingSearchUrl("  BINUS Kemanggisan  ")).toBe(
        "/housing/search?q=BINUS%20Kemanggisan"
      );
      expect(buildHousingSearchUrl("A&B / C?")).toBe(
        "/housing/search?q=A%26B%20%2F%20C%3F"
      );
    });
  });

  describe("buildGroupInvitePath", () => {
    it("returns the match page path for the property", () => {
      expect(buildGroupInvitePath("prop-42")).toBe("/listing/match/prop-42");
    });
  });

  describe("filterAndSortProperties", () => {
    const p1 = makeProperty({
      id: "p1",
      title: "Alpha Loft",
      address: { street: "Jl. Anggrek 1", city: "Jakarta", postalCode: "11530" },
      rent: { amount: 5000000, currency: "IDR", period: "monthly" },
      createdAt: new Date("2025-01-10T00:00:00Z"),
    });
    const p2 = makeProperty({
      id: "p2",
      title: "Beta Dorm",
      address: { street: "Jl. Melati 9", city: "Bandung", postalCode: "40111" },
      rent: { amount: 2000000, currency: "IDR", period: "monthly" },
      createdAt: {
        toMillis: () => new Date("2025-03-01T00:00:00Z").getTime(),
      } as unknown as Property["createdAt"],
    });
    const p3 = makeProperty({
      id: "p3",
      title: "Gamma House",
      address: { street: "Jl. Kenanga 5", city: "Surabaya", postalCode: "60111" },
      rent: { amount: 3500000, currency: "IDR", period: "monthly" },
      createdAt: new Date("2025-02-01T00:00:00Z"),
    });

    it("filters case-insensitively across title, street, and city", () => {
      const list = [p1, p2, p3];
      expect(filterAndSortProperties(list, "  alpha ", "savedAt-desc").map((p) => p.id)).toEqual([
        "p1",
      ]);
      expect(filterAndSortProperties(list, "MELATI", "savedAt-desc").map((p) => p.id)).toEqual([
        "p2",
      ]);
      expect(filterAndSortProperties(list, "surabaya", "savedAt-desc").map((p) => p.id)).toEqual([
        "p3",
      ]);
    });

    it("sorts by savedAt-desc across Date and Firestore-like Timestamp without mutating input", () => {
      const list = [p1, p2, p3];
      const snapshot = [...list];

      const sorted = filterAndSortProperties(list, "", "savedAt-desc");

      expect(sorted.map((p) => p.id)).toEqual(["p2", "p3", "p1"]);
      expect(list).toEqual(snapshot);
    });

    it("sorts by price-asc and price-desc", () => {
      const list = [p1, p2, p3];

      expect(filterAndSortProperties(list, "", "price-asc").map((p) => p.id)).toEqual([
        "p2",
        "p3",
        "p1",
      ]);
      expect(filterAndSortProperties(list, "", "price-desc").map((p) => p.id)).toEqual([
        "p1",
        "p3",
        "p2",
      ]);
    });
  });
});
