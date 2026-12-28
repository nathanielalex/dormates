// types/group.ts
import { Timestamp } from "firebase/firestore";
import { UserAccount } from "./user";
import { Property } from "./property";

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
  memberIds: string[];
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
  applyConsent: boolean;
}

export interface GroupMemberWithUser extends GroupMember {
  user: UserAccount;
}

export interface GroupWithMembers extends Group {
  members: GroupMemberWithUser[];
}

export interface GroupWithMembersAndProperty extends Group {
  members: GroupMemberWithUser[];
  property: Property
}
