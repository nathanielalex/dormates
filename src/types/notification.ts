// types/notification.ts
import { Timestamp } from "firebase/firestore";

// Represents the data structure within a Firestore 'notifications' document
export interface NotificationData {
  recipientId: string; // The user who receives the notification
  type: "application" | "message" | "group_invite" | "application_status";
  title: string;
  message: string;
  relatedId?: string; // ID of related document (e.g., applicationId, groupId)
  read: boolean;
  createdAt: Timestamp;
}

// Includes the document ID
export interface Notification extends NotificationData {
  id: string;
}
