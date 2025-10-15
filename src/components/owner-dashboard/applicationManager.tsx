// src/components/owner-dashboard/ApplicationsManager.tsx
import { useEffect, useState } from 'react';
import { Search, User, Users, Mail, Phone, Calendar } from 'lucide-react';
import { Application } from '@/types/application';
import { Property } from '@/types/property';
import { fetchApplicationsForOwner } from '@/firebase/services/application';
import { getPropertiesByOwner } from '@/firebase/services/property';
import { getUserById } from '@/firebase/services/users';
import { fetchGroupAndMembersById } from '@/firebase/services/group';
import {
  StudentData,
  OwnerData,
  UserAccount
} from '@/types/user';
import { GroupWithMembers } from '@/types/group';
import { ApplicationRental } from '@/types';

// This interface combines Firestore 'Application' data with user/group details
export interface ApplicationWithDetails extends Application {
  applicantName: string;
  applicantEmail?: string;
  applicantPhone?: string;
  applicantType: 'individual' | 'group';
  groupMembers?: string[];
  message?: string; // Added optional message based on component usage
}

interface ApplicationsManagerProps {
  ownerId: string;
  onUpdateApplicationStatus: (
    id: string,
    status: ApplicationRental["status"]
  ) => void;
}

export function ApplicationsManager({ ownerId, onUpdateApplicationStatus }: ApplicationsManagerProps) {
  const [applications, setApplications] = useState<ApplicationWithDetails[]>([]);
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [listingFilter, setListingFilter] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      if (!ownerId) return;

      setLoading(true);
      try {
        // 1. Fetch properties owned by the user
        const fetchedListings = await getPropertiesByOwner(ownerId);
        setListings(fetchedListings);

        // 2. Fetch applications for those properties
        const fetchedApplications = await fetchApplicationsForOwner(ownerId);

        // 3. Enrich applications with applicant details
        const applicationsWithDetails = await Promise.all(
          fetchedApplications.map(async (app) => {
            let applicantName = 'Unknown Applicant';
            let applicantEmail = '';
            let applicantPhone = '';
            let groupMembers: string[] = [];
            let applicantType: 'individual' | 'group' = 'individual';

            if (app.groupId) {
              // Group application
              const groupData = await fetchGroupAndMembersById(app.groupId);
              applicantType = 'group';
              if (groupData) {
                // FIX: Use 'groupName' from group.ts
                applicantName = groupData.groupName;
                // FIX: 'name' is on the base UserAccount type, no need to cast
                groupMembers = groupData.members.map(member => member.user.name);
              }
            } else if (app.applicantId) {
              // Individual application
              const userData = await getUserById(app.applicantId);
              applicantType = 'individual';
              if (userData) {
                applicantName = userData.name || 'Unknown User';
                applicantEmail = userData.email;
                
                // FIX: Correctly check user role for phone number
                if (userData.role === 'owner') {
                  applicantPhone = userData.contactNumber || ''; // From OwnerData in user.ts
                }
                // Note: StudentData does not have a contactNumber property
              }
            }

            // Construct the enriched application object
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
        
        setApplications(applicationsWithDetails);
      } catch (error) {
        console.error("Failed to fetch applications or listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [ownerId]);


  const filteredApplications = applications.filter((app) => {
    const matchesSearch = app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (app.applicantEmail?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesListing = listingFilter === 'all' || app.propertyId === listingFilter;
    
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
      // FIX: Removed "withdrawn" case as requested
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getListingTitle = (listingId: string) => {
    return listings.find(l => l.id === listingId)?.title || 'Unknown Listing';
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
        <h2 className="text-2xl font-bold tracking-tight">Manage Applications</h2>
        <p className="text-muted-foreground">
          Review and respond to rental applications
        </p>
      </div>

      {/* Filters */}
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
              <option value="accepted">Approved</option>
              <option value="rejected">Rejected</option>
              {/* FIX: Removed "withdrawn" option */}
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

      {/* Applications List */}
      <div className="space-y-4">
        {filteredApplications.length === 0 ? (
          <div className="bg-card rounded-lg border p-12 text-center">
            <p className="text-muted-foreground">No applications found matching your criteria.</p>
          </div>
        ) : (
          filteredApplications.map((application) => (
            <div key={application.id} className="bg-card rounded-lg border p-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{application.applicantName}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    Applied for {getListingTitle(application.propertyId)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onUpdateApplicationStatus(application.id, 'approved')}
                    disabled={application.status === 'accepted'}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onUpdateApplicationStatus(application.id, 'rejected')}
                    disabled={application.status === 'rejected'}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Reject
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
                    <span>Submitted: {new Date(application.submittedAt.toDate()).toLocaleDateString()}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  {application.applicantType === 'individual' ? (
                    <User className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Users className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span>{application.applicantType === 'individual' ? 'Individual' : 'Group'}</span>
                </div>
              </div>
              
              {/* FIX: Check for 'message' which is missing from ApplicationData type */}
              {application.message && (
                <div className="mb-4 p-3 bg-accent rounded-lg">
                  <p className="text-sm font-medium mb-1">Applicant Message:</p>
                  <p className="text-sm text-muted-foreground">{application.message}</p>
                </div>
              )}
              
              {application.applicantType === 'group' && application.groupMembers && application.groupMembers.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium mb-2">Group Members:</p>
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
          ))
        )}
      </div>
    </div>
  );
}