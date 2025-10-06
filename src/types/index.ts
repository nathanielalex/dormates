// src/types/index.ts
export interface RentalListing {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFootage: number;
  availableFrom: string;
  isActive: boolean;
  images: string[];
  amenities: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationRental {
  id: string;
  listingId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantType: 'individual' | 'group';
  groupMembers?: string[];
  moveInDate: string;
  leaseDuration: number;
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn';
  message?: string;
  appliedAt: string;
  lastContacted?: string;
}

export interface OwnerDashboardStats {
  totalListings: number;
  activeListings: number;
  totalApplications: number;
  pendingApplications: number;
}