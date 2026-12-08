"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  ReactNode,
} from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

import { auth, db } from "@/firebase/firebaseConfig";
import {
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  signInWithGoogle,
  signInWithPhone,
  verifyPhoneCode,
  signUpWithEmailOwner,
  signInWithGoogleOwner,
} from "@/firebase/auth";
import { OwnerData, StudentData } from "@/types/user";

export type AppUser = (StudentData | OwnerData) & {
  uid: string;
  email?: string | null;
};

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  signIn: typeof signInWithEmail;
  signUp: typeof signUpWithEmail;
  signUpOwner: typeof signUpWithEmailOwner;
  signInWithGoogleOwner: typeof signInWithGoogleOwner;
  signOut: typeof signOutUser;
  signInWithGoogle: typeof signInWithGoogle;
  signInWithPhone: typeof signInWithPhone;
  verifyPhoneCode: typeof verifyPhoneCode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (authUser) => {
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
        unsubscribeUserDoc = null;
      }

      if (authUser) {
        setLoading(true);
        const userDocRef = doc(db, "users", authUser.uid);

        unsubscribeUserDoc = onSnapshot(
          userDocRef,
          (userDoc) => {
            if (userDoc.exists()) {
              const fullUserProfile: AppUser = {
                uid: authUser.uid,
                email: authUser.email,
                ...userDoc.data(),
              } as AppUser;
              setUser(fullUserProfile);
            } else {
              console.warn("User exists in Auth, but not in Firestore.");
              setUser({ uid: authUser.uid, email: authUser.email } as AppUser);
            }
            setLoading(false);
            setInitialized(true);
          },
          (error) => {
            console.error("Failed to subscribe to user profile:", error);
            setUser({ uid: authUser.uid, email: authUser.email } as AppUser);
            setLoading(false);
            setInitialized(true);
          }
        );
      } else {
        setUser(null);
        setLoading(false);
        setInitialized(true);
      }
    });

    return () => {
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
      }
      unsubscribeAuth();
    };
  }, []);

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
      {initialized && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
