// services/chatService.ts

import { Chat, ChatData, ChatWithUsers, Message, MessageData } from "@/types/chat";
import { db } from "../firebaseConfig"; // Adjust path to your firebase config
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  writeBatch,
  Timestamp,
  increment,
  arrayUnion,
  Unsubscribe,
  updateDoc,
} from "firebase/firestore";
import { getUserById } from "./users";

/**
 * Generates a unique, consistent chat ID for any two users.
 * @param userId1 The ID of the first user.
 * @param userId2 The ID of the second user.
 * @returns A sorted, combined string ID.
 */
export const generateChatId = (userId1: string, userId2: string): string => {
  return [userId1, userId2].sort().join("_");
};

/**
 * Creates a new chat room document if one doesn't already exist for the two users.
 * @param userId1 The ID of the first user.
 * @param userId2 The ID of the second user.
 * @returns The ID of the created or existing chat room.
 */
export async function createChatRoom(
  userId1: string,
  userId2: string
): Promise<string> {
  if (userId1 === userId2) {
    throw new Error("Cannot create a chat room with the same user ID.");
  }

  const chatId = generateChatId(userId1, userId2);
  const chatDocRef = doc(db, "chats", chatId);
  const docSnap = await getDoc(chatDocRef);

  if (!docSnap.exists()) {
    const newChatData: ChatData = {
      participantIds: [userId1, userId2],
      createdAt: Timestamp.now(),
      unreadMessages: {
        [userId1]: 0,
        [userId2]: 0,
      },
      // lastMessage is intentionally omitted on creation
    };

    await setDoc(chatDocRef, newChatData);
  }

  const user1Ref = doc(db, "users", userId1);
  const user2Ref = doc(db, "users", userId2);

  await Promise.all([
    setDoc(
      user1Ref,
      { linkedUserIds: arrayUnion(userId2) },
      { merge: true }
    ),
    setDoc(
      user2Ref,
      { linkedUserIds: arrayUnion(userId1) },
      { merge: true }
    ),
  ]);

  return chatId;
}

/**
 * Sends a message and updates the parent chat document atomically using a batch write.
 * @param chatId The ID of the chat room.
 * @param senderId The ID of the user sending the message.
 * @param text The content of the message.
 */
export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string
): Promise<void> {
  const chatDocRef = doc(db, "chats", chatId);
  const messagesCollectionRef = collection(chatDocRef, "messages");
  const newMessageDocRef = doc(messagesCollectionRef); // Create a new doc with a random ID

  // Determine the receiver's ID to increment their unread count
  const participants = chatId.split("_");
  const receiverId = participants.find((id) => id !== senderId);

  if (!receiverId) {
    throw new Error("Receiver not found in chat participants.");
  }

  const batch = writeBatch(db);

  // 1. Add the new message to the 'messages' subcollection
  const newMessageData: MessageData = {
    senderId,
    text,
    timestamp: Timestamp.now(),
  };
  batch.set(newMessageDocRef, newMessageData);

  // 2. Update the 'lastMessage' and 'unreadMessages' on the parent chat document
  batch.update(chatDocRef, {
    lastMessage: newMessageData,
    [`unreadMessages.${receiverId}`]: increment(1), // Use dot notation and atomic increment
  });

  await batch.commit();
}

/**
 * Sets up a real-time listener for messages in a chat.
 * @param chatId The ID of the chat to listen to.
 * @param onNewMessages A callback function that receives the array of messages.
 * @returns The unsubscribe function to detach the listener.
 */
export function getMessages(
  chatId: string,
  onNewMessages: (messages: Message[]) => void
): Unsubscribe {
  const messagesCollectionRef = collection(db, "chats", chatId, "messages");
  const q = query(messagesCollectionRef, orderBy("timestamp", "asc"));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as MessageData),
    }));
    onNewMessages(messages);
  });

  return unsubscribe;
}

/**
 * Fetches all chat rooms a user is a part of.
 * @param userId The ID of the user.
 * @returns A promise resolving to an array of the user's chats.
 */
export async function fetchUserChats(userId: string): Promise<Chat[]> {
  const chatsCollectionRef = collection(db, "chats");
  const q = query(
    chatsCollectionRef,
    where("participantIds", "array-contains", userId)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) return [];

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as ChatData),
  }));
}

/**
 * Marks messages in a chat as read for a specific user by resetting their unread count.
 * @param chatId The ID of the chat room.
 * @param userId The ID of the user for whom to reset the count.
 */
export async function markMessagesAsRead(
  chatId: string,
  userId: string
): Promise<void> {
  const chatDocRef = doc(db, "chats", chatId);
  await updateDoc(chatDocRef, {
    [`unreadMessages.${userId}`]: 0,
  });
}


export async function fetchOldUserChats(
  userId: string
): Promise<ChatWithUsers[]> {
  const chatsCollectionRef = collection(db, "chats");

  // Query for chats containing the user
  const q = query(
    chatsCollectionRef,
    where("participantIds", "array-contains", userId)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) return [];

  // Filter for chats where lastMessage exists
  const chatsWithLastMessage = snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...(doc.data() as ChatData),
    }))
    .filter(
      (chat) => chat.lastMessage !== undefined && chat.lastMessage !== null
    );

  const chatsWithUsers: ChatWithUsers[] = [];

  for (const chat of chatsWithLastMessage) {
    const [userId1, userId2] = chat.participantIds;

    // Fetch both users in parallel
    const [user1, user2] = await Promise.all([
      getUserById(userId1),
      getUserById(userId2),
    ]);

    if (!user1 || !user2) {
      console.warn(`One or both users not found for chat ${chat.id}`);
      continue;
    }

    const currentUser = user1.id === userId ? user1 : user2;
    const otherUser = user1.id === userId ? user2 : user1;

    chatsWithUsers.push({
      ...chat,
      currentUser,
      otherUser,
    });
  }

  return chatsWithUsers;
}

export async function fetchNewUserChats(
  userId: string
): Promise<ChatWithUsers[]> {
  const chatsCollectionRef = collection(db, "chats");

  const q = query(
    chatsCollectionRef,
    where("participantIds", "array-contains", userId)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) return [];

  // Get chats that do NOT have a lastMessage
  const chatsWithoutLastMessage = snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...(doc.data() as ChatData),
    }))
    .filter((chat) => !chat.lastMessage);

  // For each chat, fetch user data and attach currentUser and otherUser
  const chatsWithUsers: ChatWithUsers[] = [];

  for (const chat of chatsWithoutLastMessage) {
    const [userId1, userId2] = chat.participantIds;

    // Fetch both users in parallel
    const [user1, user2] = await Promise.all([
      getUserById(userId1),
      getUserById(userId2),
    ]);

    if (!user1 || !user2) {
      console.warn(`One or both users not found for chat ${chat.id}`);
      continue; // skip this chat or handle as needed
    }

    const currentUser = user1.id === userId ? user1 : user2;
    const otherUser = user1.id === userId ? user2 : user1;

    chatsWithUsers.push({
      ...chat,
      currentUser,
      otherUser,
    });
  }

  return chatsWithUsers;
}

/**
 * Fetches a specific chat by its ID and includes user data for both participants.
 * @param chatId The ID of the chat room.
 * @param userId The ID of the current user.
 * @returns A promise resolving to the chat with user data or null if not found.
 */
export async function fetchChatById(
  chatId: string,
  userId: string
): Promise<ChatWithUsers | null> {
  const chatDocRef = doc(db, "chats", chatId);
  const docSnap = await getDoc(chatDocRef);

  if (!docSnap.exists()) {
    return null;
  }

  const chatData = {
    id: docSnap.id,
    ...(docSnap.data() as ChatData),
  };

  const [userId1, userId2] = chatData.participantIds;

  // Fetch both users in parallel
  const [user1, user2] = await Promise.all([
    getUserById(userId1),
    getUserById(userId2),
  ]);

  if (!user1 || !user2) {
    console.warn(`One or both users not found for chat ${chatId}`);
    return null;
  }

  const currentUser = user1.id === userId ? user1 : user2;
  const otherUser = user1.id === userId ? user2 : user1;

  return {
    ...chatData,
    currentUser,
    otherUser,
  };
}

/**
 * Initializes the messages subcollection for an existing chat room with no messages.
 * @param senderId The ID of the user sending the initial message.
 * @param receiverId The ID of the user receiving the initial message.
 * @param initialMessage The content of the initial message.
 * @returns A promise resolving to the chat with user data or null if the chat doesn't exist.
 */
export async function initializeMessagesSubcollection(
  senderId: string,
  receiverId: string,
  initialMessage: string
): Promise<ChatWithUsers | null> {
  const chatId = generateChatId(senderId, receiverId);
  const chatDocRef = doc(db, "chats", chatId);
  const messagesCollectionRef = collection(chatDocRef, "messages");

  // Check if the chat room exists
  const chatDocSnap = await getDoc(chatDocRef);
  if (!chatDocSnap.exists()) {
    return null;
  }

  // Check if the messages subcollection has any documents
  const messagesSnapshot = await getDocs(messagesCollectionRef);
  if (!messagesSnapshot.empty) {
    throw new Error(`Messages subcollection already exists for chat ${chatId}`);
  }

  // Initialize the messages subcollection with the first message
  const newMessageDocRef = doc(messagesCollectionRef);
  const batch = writeBatch(db);

  const newMessageData: MessageData = {
    senderId,
    text: initialMessage,
    timestamp: Timestamp.now(),
  };

  // Add the initial message
  batch.set(newMessageDocRef, newMessageData);

  // Update the chat document with lastMessage and unreadMessages
  batch.update(chatDocRef, {
    lastMessage: newMessageData,
    [`unreadMessages.${receiverId}`]: increment(1),
  });

  await batch.commit();

  // Fetch the chat data
  const chatData = {
    id: chatDocSnap.id,
    ...(chatDocSnap.data() as ChatData),
  };

  // Fetch user data
  const [user1, user2] = await Promise.all([
    getUserById(senderId),
    getUserById(receiverId),
  ]);

  if (!user1 || !user2) {
    console.warn(`One or both users not found for chat ${chatId}`);
    return null;
  }

  const currentUser = user1.id === senderId ? user1 : user2;
  const otherUser = user1.id === senderId ? user2 : user1;

  return {
    ...chatData,
    currentUser,
    otherUser,
  };
}
