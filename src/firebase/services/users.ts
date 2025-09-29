// src/firebase/services/users.ts

import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

const usersCollection = "users";

// Function to create a user profile document
export const createUserProfile = async (
  userId: string,
  data: { email: string; name?: string; role: string }
) => {
  try {
    const userRef = doc(db, usersCollection, userId);
    await setDoc(userRef, data);
  } catch (error) {
    console.error("Error creating user profile: ", error);
  }
};

// Function to get a user's profile
export const getUserProfile = async (userId: string) => {
  try {
    const userRef = doc(db, usersCollection, userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return userSnap.data();
    } else {
      console.log("No such user!");
      return null;
    }
  } catch (error) {
    console.error("Error fetching user profile: ", error);
    return null;
  }
};

// ... add other user-related functions like updateUserProfile
