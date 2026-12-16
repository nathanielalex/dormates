import type { Property } from "@/types/property";

export type ApplicationSortOption = "savedAt-desc" | "price-asc" | "price-desc";

/**
 * Builds the housing search route with an optional encoded `q` query parameter.
 */
export function buildHousingSearchUrl(query: string): string {
  const trimmed = query.trim();
  if (!trimmed) {
    return "/housing/search";
  }
  return `/housing/search?q=${encodeURIComponent(trimmed)}`;
}

/**
 * Builds the relative route where prospective roommates can view/match with a group's property.
 */
export function buildGroupInvitePath(propertyId: string): string {
  return `/listing/match/${propertyId}`;
}

function getTimestampMillis(value: Property["createdAt"] | undefined): number {
  if (!value) return 0;
  if (value instanceof Date) {
    return value.getTime();
  }
  if (typeof (value as { toMillis?: () => number }).toMillis === "function") {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof (value as { seconds?: number }).seconds === "number") {
    return (value as { seconds: number }).seconds * 1000;
  }
  return 0;
}

/**
 * Filters properties by title/street/city and sorts them without mutating the input array.
 */
export function filterAndSortProperties(
  properties: Property[],
  searchTerm: string,
  sortOption: ApplicationSortOption
): Property[] {
  const query = searchTerm.trim().toLowerCase();

  const filtered = query
    ? properties.filter(
        (p) =>
          p.title?.toLowerCase().includes(query) ||
          p.address?.street?.toLowerCase().includes(query) ||
          p.address?.city?.toLowerCase().includes(query)
      )
    : [...properties];

  return filtered.sort((a, b) => {
    switch (sortOption) {
      case "price-asc":
        return (a.rent?.amount ?? 0) - (b.rent?.amount ?? 0);
      case "price-desc":
        return (b.rent?.amount ?? 0) - (a.rent?.amount ?? 0);
      case "savedAt-desc":
      default:
        return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
    }
  });
}
