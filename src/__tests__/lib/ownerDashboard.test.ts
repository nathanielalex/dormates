import { describe, it, expect } from "vitest";
import {
  applyApplicationStatusUpdate,
  computeOwnerDashboardStats,
  formatPendingBadge,
} from "@/lib/ownerDashboard";

describe("computeOwnerDashboardStats", () => {
  it("returns zeros when properties and applications are empty", () => {
    expect(computeOwnerDashboardStats([], [])).toEqual({
      totalListings: 0,
      activeListings: 0,
      totalApplications: 0,
      pendingApplications: 0,
    });
  });

  it("counts active listings and pending applications accurately", () => {
    const properties = [
      { isAvailable: true },
      { isAvailable: false },
      { isAvailable: true },
    ];
    const applications = [
      { status: "pending" as const },
      { status: "accepted" as const },
      { status: "rejected" as const },
      { status: "pending" as const },
    ];

    expect(computeOwnerDashboardStats(properties, applications)).toEqual({
      totalListings: 3,
      activeListings: 2,
      totalApplications: 4,
      pendingApplications: 2,
    });
  });
});

describe("applyApplicationStatusUpdate", () => {
  const sample = [
    { id: "app-1", status: "pending" as const, applicantName: "Alice" },
    { id: "app-2", status: "accepted" as const, applicantName: "Bob" },
  ];

  it("updates matching application from pending to accepted without mutating input", () => {
    const updated = applyApplicationStatusUpdate(sample, "app-1", "accepted");

    expect(updated).toEqual([
      { id: "app-1", status: "accepted", applicantName: "Alice" },
      { id: "app-2", status: "accepted", applicantName: "Bob" },
    ]);
    expect(sample[0].status).toBe("pending");
    expect(updated).not.toBe(sample);
  });

  it("updates matching application from pending or accepted to rejected", () => {
    expect(applyApplicationStatusUpdate(sample, "app-1", "rejected")[0].status).toBe(
      "rejected"
    );
    expect(applyApplicationStatusUpdate(sample, "app-2", "rejected")[1].status).toBe(
      "rejected"
    );
  });

  it("leaves applications unchanged when no ID matches", () => {
    const updated = applyApplicationStatusUpdate(sample, "missing", "rejected");
    expect(updated).toEqual(sample);
  });

  it("reduces pendingApplications when pending becomes accepted and leaves it unchanged when accepted becomes rejected", () => {
    const properties = [{ isAvailable: true }];
    const initialStats = computeOwnerDashboardStats(properties, sample);
    expect(initialStats.pendingApplications).toBe(1);

    const afterAccept = applyApplicationStatusUpdate(sample, "app-1", "accepted");
    expect(
      computeOwnerDashboardStats(properties, afterAccept).pendingApplications
    ).toBe(0);

    const afterRejectAccepted = applyApplicationStatusUpdate(
      sample,
      "app-2",
      "rejected"
    );
    expect(
      computeOwnerDashboardStats(properties, afterRejectAccepted).pendingApplications
    ).toBe(1);
  });
});

describe("formatPendingBadge", () => {
  it("returns null for zero, negative, NaN, and Infinity", () => {
    expect(formatPendingBadge(0)).toBeNull();
    expect(formatPendingBadge(-3)).toBeNull();
    expect(formatPendingBadge(Number.NaN)).toBeNull();
    expect(formatPendingBadge(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it("formats positive integers up to 99 and caps higher values at 99+", () => {
    expect(formatPendingBadge(1)).toBe("1");
    expect(formatPendingBadge(42)).toBe("42");
    expect(formatPendingBadge(99)).toBe("99");
    expect(formatPendingBadge(100)).toBe("99+");
    expect(formatPendingBadge(250)).toBe("99+");
  });
});
