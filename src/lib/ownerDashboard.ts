import { Application } from "@/types/application";
import { Property } from "@/types/property";

export type ApplicationDecisionStatus = "accepted" | "rejected";

export interface OwnerDashboardStats {
  totalListings: number;
  activeListings: number;
  totalApplications: number;
  pendingApplications: number;
}

/**
 * Computes summary counts displayed on the owner dashboard from the owner's
 * properties and applications.
 */
export function computeOwnerDashboardStats(
  properties: Pick<Property, "isAvailable">[],
  applications: Pick<Application, "status">[]
): OwnerDashboardStats {
  const totalListings = properties.length;
  const activeListings = properties.filter((p) => p.isAvailable).length;
  const totalApplications = applications.length;
  const pendingApplications = applications.filter(
    (app) => app.status === "pending"
  ).length;

  return {
    totalListings,
    activeListings,
    totalApplications,
    pendingApplications,
  };
}

/**
 * Returns a new applications array with the matching application's status updated.
 */
export function applyApplicationStatusUpdate<
  T extends Pick<Application, "id" | "status">,
>(applications: T[], id: string, status: ApplicationDecisionStatus): T[] {
  return applications.map((app) => (app.id === id ? { ...app, status } : app));
}

/**
 * Formats a pending application count for a notification badge, returning null
 * when there is nothing to highlight.
 */
export function formatPendingBadge(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) {
    return null;
  }

  const whole = Math.floor(count);
  return whole > 99 ? "99+" : String(whole);
}
