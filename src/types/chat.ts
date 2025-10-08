// types/chat.ts
import { Timestamp } from "firebase/firestore";
import { UserAccount } from "./user";

// Represents a message within the 'messages' subcollection
export interface MessageData {
  senderId: string;
  text: string;
  timestamp: Timestamp;
}

export interface Message extends MessageData {
  id: string; // The auto-generated messageId
}

// Represents the main 'chats' document
export interface ChatData {
  participantIds: [string, string];
  createdAt: Timestamp;
  lastMessage?: {
    // Optional: won't exist for a new, empty chat
    text: string;
    senderId: string;
    timestamp: Timestamp;
  };
  unreadMessages: {
    [key: string]: number; // e.g., { userId1: 0, userId2: 3 }
  };
}

// Includes the document ID
export interface Chat extends ChatData {
  id: string; // The composite chatId (e.g., userId1_userId2)
}

export interface ChatWithUsers extends Chat {
  currentUser: UserAccount;
  otherUser: UserAccount;
}