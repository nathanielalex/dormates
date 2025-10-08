
'use client';

import { useState, useEffect } from 'react';
import { DashboardHeader } from './dashboardHeader';
import { DashboardStats } from './dashboardStats';
import { ListingsManager } from './listingManager';
import { ApplicationsManager } from './applicationManager';
import { RentalListing, OwnerDashboardStats, ApplicationRental } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { getPropertiesByOwner } from '@/firebase/services/property';
import { fetchApplicationsForOwner } from '@/firebase/services/application';

export function OwnerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'listings' | 'applications'>('listings');
  const [listings, setListings] = useState<RentalListing[]>([]);
  const [applications, setApplications] = useState<ApplicationRental[]>([]);
  const [stats, setStats] = useState<OwnerDashboardStats>({
    totalListings: 0,
    activeListings: 0,
    totalApplications: 0,
    pendingApplications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      try {
        // Fetch properties and applications
        const [properties, ownerApplications] = await Promise.all([
          getPropertiesByOwner(user.uid),
          fetchApplicationsForOwner(user.uid),
        ]);

        // Calculate stats
        const totalListings = properties.length;
        const activeListings = properties.filter(p => p.isAvailable).length;
        const totalApplications = ownerApplications.length;
        const pendingApplications = ownerApplications.filter(
          app => app.status === 'pending'
        ).length;

        setStats({
          totalListings,
          activeListings,
          totalApplications,
          pendingApplications,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.uid]);

  // const handleAddListing = (newListing: Omit<RentalListing, 'id' | 'createdAt' | 'updatedAt'>) => {
  //   const listing: RentalListing = {
  //     ...newListing,
  //     id: Date.now().toString(),
  //     createdAt: new Date().toISOString(),
  //     updatedAt: new Date().toISOString(),
  //   };
  //   setListings(prev => [...prev, listing]);
  // };

  // const handleUpdateListing = (id: string, updates: Partial<RentalListing>) => {
  //   setListings(prev => prev.map(listing => 
  //     listing.id === id 
  //       ? { ...listing, ...updates, updatedAt: new Date().toISOString() }
  //       : listing
  //   ));
  // };

  // const handleDeleteListing = (id: string) => {
  //   setListings(prev => prev.filter(listing => listing.id !== id));
  // };

  const handleUpdateApplicationStatus = (
    id: string,
    status: ApplicationRental["status"]
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id
          ? { ...app, status, lastContacted: new Date().toISOString() }
          : app
      )
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <div className="container mx-auto p-4 lg:p-6">
        <DashboardStats stats={stats} />
        
        {/* Tab Navigation */}
        <div className="flex border-b mt-8">
          <button
            onClick={() => setActiveTab('listings')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'listings'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Rental Listings
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'applications'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Applications
          </button>
        </div>
        
        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'listings' && (
            <ListingsManager />
          )}
          
          {activeTab === 'applications' && (
            <ApplicationsManager
              applications={applications}
              listings={listings}
              onUpdateApplicationStatus={handleUpdateApplicationStatus}
            />
          )}
        </div>
      </div>
    </div>
  );
}
