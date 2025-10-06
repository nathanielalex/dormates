// src/context/AuthContext.tsx
"use client"

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  ReactNode,
} from "react"
import { onAuthStateChanged } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"

// Firebase Imports
import { auth, db } from "@/firebase/firebaseConfig" // Make sure to export 'db' from your config
import {
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  signInWithGoogle,
  signInWithPhone,
  verifyPhoneCode,
  signUpWithEmailOwner,
  signInWithGoogleOwner,
} from "@/firebase/auth"
import { OwnerData, StudentData } from "@/types/user"

// Import your custom user types
// (Adjust the path if necessary)
// import type { StudentUser, OwnerUser } from "@/firebase/services/users"

// 1. Define a comprehensive AppUser type for FirebaseAuth
export type AppUser = (StudentData | OwnerData) & {
  uid: string
  email?: string | null
}

// Define the shape of the context data
interface AuthContextType {
  user: AppUser | null // Use the new AppUser type
  loading: boolean
  signIn: typeof signInWithEmail
  signUp: typeof signUpWithEmail
  signUpOwner: typeof signUpWithEmailOwner
  signInWithGoogleOwner: typeof signInWithGoogleOwner
  signOut: typeof signOutUser
  signInWithGoogle: typeof signInWithGoogle
  signInWithPhone: typeof signInWithPhone
  verifyPhoneCode: typeof verifyPhoneCode
}

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Create the provider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null) // Use the new AppUser type
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        // 2. User is authenticated, now fetch Firestore profile
        const userDocRef = doc(db, "users", authUser.uid)
        const userDoc = await getDoc(userDocRef)

        if (userDoc.exists()) {
          // 3. Merge auth data and Firestore data
          const fullUserProfile: AppUser = {
            uid: authUser.uid,
            email: authUser.email,
            ...userDoc.data(),
          } as AppUser
          setUser(fullUserProfile)
        } else {
          // This can happen if profile creation fails after registration
          console.warn("User exists in Auth, but not in Firestore.")
          // Set a partial user object so the app knows the UID and email
          setUser({ uid: authUser.uid, email: authUser.email } as AppUser)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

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
  )

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

// Create a custom hook for easy access to the context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}