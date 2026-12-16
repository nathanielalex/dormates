"use client";

import { useEffect, useState } from "react";
import { Search, User, Users, Mail, Phone, Calendar } from "lucide-react";
import { toast } from "sonner";
import { Application } from "@/types/application";
import { Property } from "@/types/property";
import { fetchApplicationsForOwner } from "@/firebase/services/application";
import { getPropertiesByOwner } from "@/firebase/services/property";
import { getUserById } from "@/firebase/services/users";
import { fetchGroupAndMembersById } from "@/firebase/services/group";
import {
  ApplicationDecisionStatus,
  applyApplicationStatusUpdate,
} from "@/lib/ownerDashboard";

export interface ApplicationWithDetails extends Application {
  applicantName: string;
  applicantEmail?: string;
  applicantPhone?: string;
  applicantType: "individual" | "group";
  groupMembers?: string[];
  message?: string;
}

interface ApplicationsManagerProps {
  ownerId: string;
  onUpdateApplicationStatus: (
    id: string,
    status: ApplicationDecisionStatus
  ) => Promise<void>;
}

export function ApplicationsManager({
  ownerId,
  onUpdateApplicationStatus,
}: ApplicationsManagerProps) {
  const [applications, setApplications] = useState<ApplicationWithDetails[]>(
    []
  );
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [listingFilter, setListingFilter] = useState<string>("all");
  const [updatingDecisions, setUpdatingDecisions] = useState<
    Record<string, ApplicationDecisionStatus>
  >({});

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      if (!ownerId) return;

      setLoading(true);
      try {
        const fetchedListings = await getPropertiesByOwner(ownerId);
        if (cancelled) return;
        setListings(fetchedListings);

        const fetchedApplications = await fetchApplicationsForOwner(ownerId);

        const applicationsWithDetails = await Promise.all(
          fetchedApplications.map(async (app) => {
            let applicantName = "Unknown Applicant";
            let applicantEmail = "";
            let applicantPhone = "";
            let groupMembers: string[] = [];
            let applicantType: "individual" | "group" = "individual";

            if (app.groupId) {
              const groupData = await fetchGroupAndMembersById(app.groupId);
              applicantType = "group";
              if (groupData) {
                applicantName = groupData.groupName;
                groupMembers = groupData.members.map(
                  (member) => member.user.name
                );
              }
            } else if (app.applicantId) {
              const userData = await getUserById(app.applicantId);
              applicantType = "individual";
              if (userData) {
                applicantName = userData.name || "Unknown User";
                applicantEmail = userData.email;

                if (userData.role === "owner") {
                  applicantPhone = userData.contactNumber || "";
                }
              }
            }

            return {
              ...app,
              applicantName,
              applicantEmail,
              applicantPhone,
              applicantType,
              groupMembers,
            } as ApplicationWithDetails;
          })
        );

        if (!cancelled) {
          setApplications(applicationsWithDetails);
        }
      } catch (error) {
        console.error("Failed to fetch applications or listings:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [ownerId]);

  const handleDecision = async (
    id: string,
    status: ApplicationDecisionStatus
  ) => {
    if (updatingDecisions[id]) return;

    setUpdatingDecisions((prev) => ({ ...prev, [id]: status }));
    try {
      await onUpdateApplicationStatus(id, status);
      setApplications((prev) => applyApplicationStatusUpdate(prev, id, status));
      toast.success(
        status === "accepted"
          ? "Application accepted."
          : "Application rejected."
      );
    } catch (error) {
      console.error("Failed to update application status:", error);
      toast.error("Failed to update application status. Please try again.");
    } finally {
      setUpdatingDecisions((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.applicantEmail?.toLowerCase() || "").includes(
        searchTerm.toLowerCase()
      );
    const matchesStatus =
      statusFilter === "all" || app.status === statusFilter;
    const matchesListing =
      listingFilter === "all" || app.propertyId === listingFilter;

    return matchesSearch && matchesStatus && matchesListing;
  });

  const getStatusColor = (status: Application["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getListingTitle = (listingId: string) => {
    return listings.find((l) => l.id === listingId)?.title || "Unknown Listing";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <p className="text-lg text-muted-foreground">Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Manage Applications
        </h2>
        <p className="text-muted-foreground">
          Review and respond to rental applications
        </p>
      </div>

      <div className="bg-card rounded-lg border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search applicants..."
                className="w-full pl-10 pr-4 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={listingFilter}
              onChange={(e) => setListingFilter(e.target.value)}
              className="px-3 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Listings</option>
              {listings.map((listing) => (
                <option key={listing.id} value={listing.id}>
                  {listing.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredApplications.length === 0 ? (
          <div className="bg-card rounded-lg border p-12 text-center">
            <p className="text-muted-foreground">
              No applications found matching your criteria.
            </p>
          </div>
        ) : (
          filteredApplications.map((application) => {
            const pendingDecision = updatingDecisions[application.id];

            return (
              <div
                key={application.id}
                className="bg-card rounded-lg border p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">
                        {application.applicantName}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}
                      >
                        {application.status.charAt(0).toUpperCase() +
                          application.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      Applied for {getListingTitle(application.propertyId)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDecision(application.id, "accepted")}
                      disabled={
                        application.status === "accepted" ||
                        Boolean(pendingDecision)
                      }
                      className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {pendingDecision === "accepted"
                        ? "Approving..."
                        : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(application.id, "rejected")}
                      disabled={
                        application.status === "rejected" ||
                        Boolean(pendingDecision)
                      }
                      className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {pendingDecision === "rejected"
                        ? "Rejecting..."
                        : "Reject"}
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
                  {application.applicantEmail && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{application.applicantEmail}</span>
                    </div>
                  )}
                  {application.applicantPhone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{application.applicantPhone}</span>
                    </div>
                  )}
                  {application.submittedAt && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Submitted:{" "}
                        {new Date(
                          application.submittedAt.toDate()
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm">
                    {application.applicantType === "individual" ? (
                      <User className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Users className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span>
                      {application.applicantType === "individual"
                        ? "Individual"
                        : "Group"}
                    </span>
                  </div>
                </div>

                {application.message && (
                  <div className="mb-4 p-3 bg-accent rounded-lg">
                    <p className="text-sm font-medium mb-1">
                      Applicant Message:
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {application.message}
                    </p>
                  </div>
                )}

                {application.applicantType === "group" &&
                  application.groupMembers &&
                  application.groupMembers.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">
                        Group Members:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {application.groupMembers.map((member, index) => (
                          <span
                            key={index}
                            className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs"
                          >
                            {member}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                <div className="flex justify-between items-center text-xs text-muted-foreground pt-4 border-t">
                  <span>Application ID: {application.id}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
