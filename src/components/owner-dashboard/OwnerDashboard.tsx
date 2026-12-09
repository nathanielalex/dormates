"use client";

import { useState, useEffect, useMemo } from "react";
import { DashboardHeader } from "./dashboardHeader";
import { DashboardStats } from "./dashboardStats";
import { ListingsManager } from "./listingManager";
import { ApplicationsManager } from "./applicationManager";
import { OwnerDashboardStats } from "@/types";
import { Application } from "@/types/application";
import { Property } from "@/types/property";
import { useAuth } from "@/context/AuthContext";
import { getPropertiesByOwner } from "@/firebase/services/property";
import {
  fetchApplicationsForOwner,
  updateApplicationStatus,
} from "@/firebase/services/application";
import {
  ApplicationDecisionStatus,
  applyApplicationStatusUpdate,
  computeOwnerDashboardStats,
} from "@/lib/ownerDashboard";

export function OwnerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"listings" | "applications">(
    "listings"
  );
  const [properties, setProperties] = useState<Property[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    let cancelled = false;

    const fetchDashboardData = async () => {
      if (!user?.uid) return;

      try {
        const [ownerProperties, ownerApplications] = await Promise.all([
          getPropertiesByOwner(user.uid),
          fetchApplicationsForOwner(user.uid),
        ]);

        if (!cancelled) {
          setProperties(ownerProperties);
          setApplications(ownerApplications);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const stats = useMemo<OwnerDashboardStats>(
    () => computeOwnerDashboardStats(properties, applications),
    [properties, applications]
  );

  const handleUpdateApplicationStatus = async (
    id: string,
    status: ApplicationDecisionStatus
  ) => {
    await updateApplicationStatus(id, status);
    setApplications((prev) => applyApplicationStatusUpdate(prev, id, status));
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        pendingCount={stats.pendingApplications}
        onNotificationClick={() => setActiveTab("applications")}
      />

      <div className="container mx-auto p-4 lg:p-6">
        <DashboardStats stats={stats} />

        <div className="flex border-b mt-8">
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === "listings"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Rental Listings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === "applications"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Applications
          </button>
        </div>

        <div className="mt-6">
          {activeTab === "listings" && <ListingsManager />}

          {activeTab === "applications" && user?.uid && (
            <ApplicationsManager
              ownerId={user.uid}
              onUpdateApplicationStatus={handleUpdateApplicationStatus}
            />
          )}
        </div>
      </div>
    </div>
  );
}
