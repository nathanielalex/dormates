// types/application.ts
import { Timestamp } from "firebase/firestore";
import { UserAccount } from "./user";

// Represents the data structure within a Firestore 'applications' document
export interface ApplicationData {
  groupId: string;
  applicantId: string;
  ownerId: string;
  propertyId: string;
  status: "pending" | "accepted" | "rejected";
  submittedAt: Timestamp;
  reviewedAt?: Timestamp; // Optional: set when an owner reviews it
  rejectionReason?: string; // Optional: only if status is 'rejected'
}

// Includes the document ID, useful for your application's state
export interface Application extends ApplicationData {
  id: string;
}

export interface ApplicationWithUser extends Application {
  user: UserAccount;
}
