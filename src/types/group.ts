// types/group.ts
import { Timestamp } from "firebase/firestore";

export interface GroupPreferences {
  gender: "Male" | "Female" | "Any";
  smoking: "Yes" | "No";
  pets: "Yes" | "No";
}

// Represents the data structure within a Firestore 'groups' document
export interface GroupData {
  propertyId: string;
  creatorId: string;
  groupName: string;
  maxSize: number;
  currentSize: number;
  description: string;
  status: "forming" | "full" | "applied";
  createdAt: Timestamp;
  preferences: GroupPreferences;
}

// Includes the document ID, useful for your application's state
export interface Group extends GroupData {
  id: string;
}

// Represents a member in the 'members' subcollection
export interface GroupMember {
  userId: string;
  joinedAt: Timestamp;
}
