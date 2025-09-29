// src/components/owner-dashboard/OwnerDashboard.tsx
'use client';

import { useState } from 'react';
import { DashboardHeader } from './dashboardHeader';
import { DashboardStats } from './dashboardStats';
import { ListingsManager } from './listingManager';
import { ApplicationsManager } from './applicationManager';
import { RentalListing, Application, OwnerDashboardStats } from '@/types';

const mockStats: OwnerDashboardStats = {
  totalListings: 8,
  activeListings: 5,
  totalApplications: 23,
  pendingApplications: 7,
};

export function OwnerDashboard() {
  const [activeTab, setActiveTab] = useState<'listings' | 'applications'>('listings');
  const [listings, setListings] = useState<RentalListing[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  const handleAddListing = (newListing: Omit<RentalListing, 'id' | 'createdAt' | 'updatedAt'>) => {
    const listing: RentalListing = {
      ...newListing,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setListings(prev => [...prev, listing]);
  };

  const handleUpdateListing = (id: string, updates: Partial<RentalListing>) => {
    setListings(prev => prev.map(listing => 
      listing.id === id 
        ? { ...listing, ...updates, updatedAt: new Date().toISOString() }
        : listing
    ));
  };

  const handleDeleteListing = (id: string) => {
    setListings(prev => prev.filter(listing => listing.id !== id));
  };

  const handleUpdateApplicationStatus = (id: string, status: Application['status']) => {
    setApplications(prev => prev.map(app =>
      app.id === id
        ? { ...app, status, lastContacted: new Date().toISOString() }
        : app
    ));
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      
      <div className="container mx-auto p-4 lg:p-6">
        <DashboardStats stats={mockStats} />
        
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
            <ListingsManager
              listings={listings}
              onAddListing={handleAddListing}
              onUpdateListing={handleUpdateListing}
              onDeleteListing={handleDeleteListing}
            />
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