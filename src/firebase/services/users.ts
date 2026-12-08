import { UserAccount, UserBase } from "@/types/user";
import { db } from "../firebaseConfig"; // Adjust the path to your firebaseConfig.ts
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

// --- TYPE DEFINITIONS ---
// (Interfaces remain the same as before)

// export interface HousingPreferences {
//   maxBudget: number;
//   leaseDuration: number; // in months
//   roomType: string;
// }

// export interface LifestylePreferences {
//   smoking: string;
//   pets: string;
//   quietHours: string; // e.g., "10 PM - 8 AM"
// }

// interface BaseUser {
//   id: string;
//   email: string;
//   name: string;
//   createdAt: Timestamp;
//   profilePictureUrl?: string;
// }

// export interface StudentUser extends BaseUser {
//   role: "student";
//   university: string;
//   major: string;
//   hometown: string;
//   bio?: string;
//   housingPreferences: HousingPreferences;
//   lifestylePreferences: LifestylePreferences;
// }

// export interface OwnerUser extends BaseUser {
//   role: "owner";
//   companyName?: string;
//   contactNumber: string;
// }

// export type User = StudentUser | OwnerUser;

// --- FIRESTORE SERVICE FUNCTIONS ---

const usersCollection = "users";

/**
 * Creates a new user document in Firestore.
 * Throws an error if the operation fails.
 * @param userId - The user's unique ID from Firebase Auth.
 * @param userData - The user data to save.
 */
export async function createUser(
  userId: string,
  userData: Omit<UserBase, "createdAt">
): Promise<void> {
  try {
    const userDocRef = doc(db, usersCollection, userId);
    console.log(userDocRef);
    await setDoc(userDocRef, {
      ...userData,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error creating user document:", error);
    throw new Error("Failed to create user.");
  }
}

/**
 * Creates a user document in Firestore only if it does not already exist.
 * Returns true if a new document was created, false if it already existed.
 */
export async function createUserIfNotExists(
  userId: string,
  userData: Omit<UserBase, "createdAt">
): Promise<boolean> {
  try {
    const userDocRef = doc(db, usersCollection, userId);
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return false;
    }

    await setDoc(userDocRef, {
      ...userData,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("Error ensuring user document exists:", error);
    throw new Error("Failed to ensure user document.");
  }
}

/**
 * Fetches a single user document from Firestore by their ID.
 * Returns null if the user is not found or if an error occurs.
 * @param userId - The ID of the user to fetch.
 * @returns A User object or null.
 */
export async function getUserById(userId: string): Promise<UserAccount | null> {
  try {
    const userDocRef = doc(db, usersCollection, userId);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as UserAccount;
    } else {
      console.log("No such user document!");
      return null;
    }
  } catch (error) {
    console.error("Error fetching user:", error);
    return null; // Return null on error to prevent crashes
  }
}

/**
 * Updates an existing user's document.
 * Throws an error if the operation fails.
 * @param userId - The ID of the user to update.
 * @param updatedData - An object containing the fields to update.
 */
export async function updateUser(
  userId: string,
  updatedData: Partial<UserBase>
): Promise<void> {
  try {
    const userDocRef = doc(db, usersCollection, userId);
    await updateDoc(userDocRef, updatedData);
  } catch (error) {
    console.error("Error updating user document:", error);
    throw new Error("Failed to update user.");
  }
}

/**
 * Deletes a user document from Firestore.
 * Throws an error if the operation fails.
 * NOTE: This does NOT delete subcollections (e.g., 'likes').
 * @param userId - The ID of the user to delete.
 */
export async function deleteUser(userId: string): Promise<void> {
  try {
    const userDocRef = doc(db, usersCollection, userId);
    await deleteDoc(userDocRef);
  } catch (error) {
    console.error("Error deleting user document:", error);
    throw new Error("Failed to delete user.");
  }
}

// --- SUBCOLLECTION FUNCTIONS ('likes') ---

/**
 * Creates a "like" relationship from one user to another.
 * Throws an error if the operation fails.
 * @param currentUserId - The ID of the user performing the "like" action.
 * @param likedUserId - The ID of the user being "liked".
 */
export async function likeUser(
  currentUserId: string,
  likedUserId: string
): Promise<void> {
  try {
    const likeDocRef = doc(
      db,
      usersCollection,
      currentUserId,
      "likes",
      likedUserId
    );
    await setDoc(likeDocRef, {
      likedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error performing like action:", error);
    throw new Error("Failed to like user.");
  }
}

/**
 * Checks if a user has been "liked" back to determine a mutual match.
 * Returns false if an error occurs.
 * @param currentUserId - Your user ID.
 * @param potentialMatchId - The ID of the user you want to check for a mutual like.
 * @returns `true` if it's a match, `false` otherwise.
 */
export async function checkIfMatch(
  currentUserId: string,
  potentialMatchId: string
): Promise<boolean> {
  try {
    const likeBackDocRef = doc(
      db,
      usersCollection,
      potentialMatchId,
      "likes",
      currentUserId
    );
    const docSnap = await getDoc(likeBackDocRef);
    return docSnap.exists();
  } catch (error) {
    console.error("Error checking for a match:", error);
    return false; // Return a safe default on error
  }
}
