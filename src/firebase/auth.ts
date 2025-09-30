// This function would live in a file like src/firebase/auth.ts

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  UserCredential,
} from "firebase/auth";
import { auth } from "./firebaseConfig";
import { createUser, StudentUser } from "./services/users";

export const signUpWithEmail = async (
  email: string,
  password: string
): Promise<{ result: UserCredential | null; error: Error | null }> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    if (!user.email) {
      throw new Error("User email is null");
    }

    // 👇 Example: Create a default StudentUser object (you can customize or collect more info from form)
    const studentUser: Omit<StudentUser, "id" | "createdAt"> = {
      email: user.email,
      name: "", // You should collect this from the sign-up form
      profilePictureUrl: user.photoURL ?? "",
      role: "student",
      university: "",
      major: "",
      hometown: "",
      housingPreferences: {
        maxBudget: 0,
        leaseDuration: 0,
        roomType: "Private",
      },
      lifestylePreferences: {
        smoking: "No",
        pets: "No",
        quietHours: "10 PM - 8 AM",
      },
    };

    await createUser(user.uid, studentUser);

    return { result: userCredential, error: null };
  } catch (error) {
    console.error("Error signing up:", error);
    return {
      result: null,
      error: error as Error,
    };
  }
};

// Sign In function
export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ result: UserCredential | null; error: Error | null }> {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { result, error: null };
  } catch (error) {
    return { result: null, error: error as Error };
  }
}

// Sign Out function
export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
  }
};

/*
use the uid from Firebase Auth as the document ID in your users collection. 
This creates a direct and efficient link between the authentication record and the database record.

Create the user using a Firebase Auth function like createUserWithEmailAndPassword.
If the authentication is successful, it returns a user object containing the new uid.

Use that uid to immediately create a new document in your users collection, populating it with default information.
*/
