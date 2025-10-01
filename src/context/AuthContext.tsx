// src/context/AuthContext.tsx
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
} from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { signInWithEmail, signUpWithEmail, signOutUser, signInWithGoogle, signInWithPhone, verifyPhoneCode, signUpWithEmailOwner, signInWithGoogleOwner } from "@/firebase/auth";
import { auth } from "@/firebase/firebaseConfig";

// Define the shape of the context data
interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: typeof signInWithEmail;
  signUp: typeof signUpWithEmail;
  signUpOwner: typeof signUpWithEmailOwner,
  signInWithGoogleOwner: typeof signInWithGoogleOwner,
  signOut: typeof signOutUser;
  signInWithGoogle: typeof signInWithGoogle;
  signInWithPhone: typeof signInWithPhone;
  verifyPhoneCode: typeof verifyPhoneCode;
}

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create the provider component
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This listener is the source of truth for the user's auth state
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // Use useMemo to prevent unnecessary re-renders of consuming components
  const value = useMemo(
    () => ({
      user,
      loading,
      signIn: signInWithEmail,
      signUp: signUpWithEmail,
      signUpOwner: signUpWithEmailOwner,
      signInWithGoogleOwner,
      signOut: signOutUser,
      signInWithGoogle,
      signInWithPhone,
      verifyPhoneCode,
    }),
    [user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Create a custom hook for easy access to the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
