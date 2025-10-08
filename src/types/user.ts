// types/user.ts
import { Timestamp } from "firebase/firestore";

// Base interface with fields common to all users
export interface UserBase {
  email: string;
  name: string;
  createdAt: Timestamp;
  profilePictureUrl?: string; // Optional field
  linkedUserIds?: string[]; // Matched users the account can chat with
}

// Interface for student-specific data
export interface StudentData extends UserBase {
  role: "student";
  university: string;
  major: string;
  hometown: string;
  bio?: string;
  housingPreferences: {
    maxBudget: number;
    leaseDuration: number;
    roomType: string;
  };
  lifestylePreferences: {
    smoking: string;
    pets: string;
    quietHours: string;
  };
}

// Interface for owner-specific data
export interface OwnerData extends UserBase {
  role: "owner";
  companyName: string;
  contactNumber: string;
}

// A discriminated union of all possible user data structures
export type UserAccountData = StudentData | OwnerData;

// The final UserAccount type, including the document ID from Firestore
export type UserAccount = UserAccountData & { id: string };
