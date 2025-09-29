// src/components/owner-dashboard/ApplicationsManager.tsx
import { useState } from 'react';
import { Search, Filter, User, Users, Mail, Phone, Calendar } from 'lucide-react';
import { Application, RentalListing } from '@/types';

interface ApplicationsManagerProps {
  applications: Application[];
  listings: RentalListing[];
  onUpdateApplicationStatus: (id: string, status: Application['status']) => void;
}

export function ApplicationsManager({
  applications,
  listings,
  onUpdateApplicationStatus,
}: ApplicationsManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [listingFilter, setListingFilter] = useState<string>('all');

  const filteredApplications = applications.filter((app) => {
    const matchesSearch = app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesListing = listingFilter === 'all' || app.listingId === listingFilter;
    
    return matchesSearch && matchesStatus && matchesListing;
  });

  const getStatusColor = (status: Application['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getListingTitle = (listingId: string) => {
    return listings.find(l => l.id === listingId)?.title || 'Unknown Listing';
  };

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
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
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
        {filteredApplications.map((application) => (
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
                  Applied for {getListingTitle(application.listingId)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onUpdateApplicationStatus(application.id, 'approved')}
                  disabled={application.status === 'approved'}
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
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{application.applicantEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{application.applicantPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Move-in: {new Date(application.moveInDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {application.applicantType === 'individual' ? (
                  <User className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Users className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{application.applicantType === 'individual' ? 'Individual' : 'Group'}</span>
              </div>
            </div>
            
            {application.message && (
              <div className="mb-4 p-3 bg-accent rounded-lg">
                <p className="text-sm font-medium mb-1">Applicant Message:</p>
                <p className="text-sm text-muted-foreground">{application.message}</p>
              </div>
            )}
            
            {application.applicantType === 'group' && application.groupMembers && (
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
              <span>Applied: {new Date(application.appliedAt).toLocaleDateString()}</span>
              {application.lastContacted && (
                <span>Last contacted: {new Date(application.lastContacted).toLocaleDateString()}</span>
              )}
            </div>
          </div>
        ))}
        
        {filteredApplications.length === 0 && (
          <div className="bg-card rounded-lg border p-12 text-center">
            <p className="text-muted-foreground">No applications found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}