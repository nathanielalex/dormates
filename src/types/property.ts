// src/types/index.ts

import { Timestamp } from "firebase/firestore";

export interface Address {
  street: string;
  city: string;
  postalCode: string;
}

export interface Rent {
  amount: number;
  currency: string;
  period: "monthly" | "yearly" | "weekly"; // Or just string
}

export interface LeaseTerms {
  minDuration: number; // in months
  moveInDate: Date;
  cancellationPolicy: string;
  deposit: number;
}

export interface Rules {
  smokingAllowed: boolean;
  petsAllowed: boolean;
}

export interface Rating {
  userId: string;
  score: number;
  comment?: string;
}

export interface GeoLocation {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

// Main interface for a property listing
export interface PropertyData {
  id: string; // Document ID from Firestore
  ownerId: string;
  title: string;
  description: string;
  address: Address;
  propertyType: string;
  totalRooms: number;
  totalBathrooms: number;
  size: number; // in square meters
  maxOccupancy: number;
  rent: Rent;
  amenities: string[];
  photos: string[];
  leaseTerms: LeaseTerms;
  rules: Rules;
  utilitiesIncluded: string[];
  isAvailable: boolean;
  createdAt: Timestamp | Date;
  geoLocation: GeoLocation;
  ratings?: Rating[];
}

// This interface includes the document ID, which is useful in your application's state
export interface Property extends PropertyData {
  id: string;
}
