// This function would live in a file like src/firebase/auth.ts

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  GoogleAuthProvider,
  signOut,
  UserCredential,
  ConfirmationResult,
} from "firebase/auth";
import { auth } from "./firebaseConfig";
import { createUser, OwnerUser, StudentUser } from "./services/users";

export const signUpWithEmail = async (
  email: string,
  password: string
): Promise<{ result: UserCredential | null; error: Error | null }> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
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

export const signUpWithEmailOwner = async (
  name: string,
  companyName: string,
  contactNumber: string,
  email: string,
  password: string
): Promise<{ result: UserCredential | null; error: Error | null }> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    if (!user.email) {
      throw new Error("User email is null");
    }

    const ownerUser: Omit<OwnerUser, "id" | "createdAt"> = {
      email: user.email,
      name: name, // You should collect this from the sign-up form
      profilePictureUrl: user.photoURL ?? "",
      companyName: companyName,
      contactNumber: contactNumber,
      role: "owner",
    };

    await createUser(user.uid, ownerUser);

    return { result: userCredential, error: null };
  } catch (error) {
    console.error("Error signing up:", error);
    return {
      result: null,
      error: error as Error,
    };
  }
};

export async function signInWithGoogleOwner(): Promise<{
  result: UserCredential | null;
  error: Error | null;
}> {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    const user = result.user;
    if (user.email) {
      const ownerUser: Omit<OwnerUser, "id" | "createdAt"> = {
        email: user.email,
        name: user.displayName ?? "",
        profilePictureUrl: user.photoURL ?? "",
        companyName: "",
        contactNumber: user.phoneNumber ?? "",
        role: "owner",
      };

      try {
        await createUser(user.uid, ownerUser);
      } catch (error) {
        console.log("User document already exists");
      }
    }

    return { result, error: null };
  } catch (error) {
    return { result: null, error: error as Error };
  }
}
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

// Sign In with Google
export async function signInWithGoogle(): Promise<{
  result: UserCredential | null;
  error: Error | null;
}> {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    // Check if user document exists, if not create one
    const user = result.user;
    if (user.email) {
      const studentUser: Omit<StudentUser, "id" | "createdAt"> = {
        email: user.email,
        name: user.displayName ?? "",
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

      // Try to create user (will fail silently if already exists)
      try {
        await createUser(user.uid, studentUser);
      } catch (error) {
        // User document already exists, which is fine
        console.log("User document already exists");
      }
    }

    return { result, error: null };
  } catch (error) {
    return { result: null, error: error as Error };
  }
}

// Sign In with Phone Number
export async function signInWithPhone(
  phoneNumber: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<{ result: ConfirmationResult | null; error: Error | null }> {
  try {
    const result = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      recaptchaVerifier
    );
    return { result, error: null };
  } catch (error) {
    return { result: null, error: error as Error };
  }
}

// Verify Phone Code
export async function verifyPhoneCode(
  confirmationResult: ConfirmationResult,
  code: string
): Promise<{ result: UserCredential | null; error: Error | null }> {
  try {
    const result = await confirmationResult.confirm(code);
    const user = result.user;

    // Create user document if it doesn't exist
    if (user.phoneNumber) {
      const studentUser: Omit<StudentUser, "id" | "createdAt"> = {
        email: user.email ?? "",
        name: user.displayName ?? "",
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

      try {
        await createUser(user.uid, studentUser);
      } catch (error) {
        console.log("User document already exists");
      }
    }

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
