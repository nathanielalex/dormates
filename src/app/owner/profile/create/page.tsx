"use client"

import React, { useState, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

// Context & Firebase
import { useAuthGuard } from "@/components/AuthGuard"
import { Loading } from "@/components/Loading"
import { updateUser } from "@/firebase/services/users"
import { type OwnerData } from "@/types/user"

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, Building, Phone } from "lucide-react"
import type { PutBlobResult } from "@vercel/blob"

// --- FORM DATA STATE INTERFACE ---
interface OwnerProfileFormData {
  name: string
  companyName: string
  contactNumber: string
  profilePicture: File | null
  profilePictureUrl: string
}

export default function CreateOwnerProfilePage() {
  const router = useRouter()
  const { user, isAuthorized } = useAuthGuard({ allowedRoles: ["owner"] })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState<OwnerProfileFormData>({
    name: "",
    companyName: "",
    contactNumber: "",
    profilePicture: null,
    profilePictureUrl: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof OwnerProfileFormData, string>>>({})

  const validateForm = () => {
    const errs: Partial<Record<keyof OwnerProfileFormData, string>> = {}
    if (!formData.name.trim()) errs.name = "Full name is required"
    if (!formData.companyName.trim()) errs.companyName = "Company name is required"
    if (!formData.contactNumber.trim()) errs.contactNumber = "Contact number is required"
    if (!formData.profilePicture) errs.profilePicture = "Profile photo is required"

    setFieldErrors(errs)
    const isValid = Object.keys(errs).length === 0
    if (!isValid) setError("Please fill in all required fields.")
    else setError(null)
    return isValid
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setFormData((prev) => ({
        ...prev,
        profilePicture: file,
        profilePictureUrl: URL.createObjectURL(file),
      }))
      // Clear error message for profile picture when a file is selected
      if (fieldErrors.profilePicture) {
        setFieldErrors((p) => ({ ...p, profilePicture: undefined }))
      }
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (!user) {
        setError("You must be logged in to create a profile.")
        setLoading(false)
        return
      }

      // This check is redundant because validateForm already handles it,
      // but it satisfies TypeScript's type safety for the next step.
      if (!formData.profilePicture) {
        setError("Profile picture is missing.") // Should not happen
        setLoading(false)
        return
      }

      // 1. Upload the image to Vercel Blob
      const response = await fetch(`/api/image/upload?filename=${formData.profilePicture.name}`, {
        method: "POST",
        body: formData.profilePicture,
      })

      const uploadResult = await response.json().catch(() => null)

      if (!response.ok) {
        const message =
          uploadResult &&
          typeof uploadResult === "object" &&
          "error" in uploadResult &&
          typeof (uploadResult as { error?: unknown }).error === "string"
            ? (uploadResult as { error: string }).error
            : "Failed to upload profile picture."

        throw new Error(message)
      }

      if (
        !uploadResult ||
        typeof uploadResult !== "object" ||
        !("url" in uploadResult) ||
        typeof (uploadResult as { url?: unknown }).url !== "string"
      ) {
        throw new Error("Unexpected response from image upload.")
      }

      const newProfilePictureUrl = (uploadResult as PutBlobResult).url

      // 2. Prepare data for Firebase update
      const updatedData: Partial<OwnerData> = {
        name: formData.name,
        companyName: formData.companyName,
        contactNumber: formData.contactNumber,
        profilePictureUrl: newProfilePictureUrl,
        // It's good practice to explicitly set the role during profile creation
        role: "owner",
      }

      // 3. Update the user document in Firestore
      await updateUser(user.uid, updatedData)

      setSuccess("Profile created successfully! Redirecting...")
      setTimeout(() => router.push("/owner/dashboard"), 2000) // Redirect to an owner-specific dashboard
    } catch (err) {
      console.error("Error creating owner profile:", err)
      setError("Failed to create profile. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthorized) {
    return <Loading message="Checking access..." />
  }

  return (
    <div className="bg-muted/5 min-h-screen">
      <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-primary">
            Dormate
          </Link>
          <Button variant="ghost">Help</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto">
          {error && (
            <p className="text-sm text-center text-destructive mb-4" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-center text-green-600 mb-4" role="status">
              {success}
            </p>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Create Your Owner Profile</CardTitle>
              <CardDescription>Enter your details to get started with listing your properties.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={formData.profilePictureUrl} />
                  <AvatarFallback>
                    <User className="h-10 w-10" />
                  </AvatarFallback>
                </Avatar>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  Upload Profile Photo
                </Button>
                {fieldErrors.profilePicture && (
                  <p className="text-sm text-destructive mt-1">{fieldErrors.profilePicture}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value })
                      if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }))
                    }}
                    className="pl-9"
                    aria-invalid={!!fieldErrors.name}
                  />
                </div>
                {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                 <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="companyName"
                    value={formData.companyName}
                    onChange={(e) => {
                      setFormData({ ...formData, companyName: e.target.value })
                      if (fieldErrors.companyName) setFieldErrors((p) => ({ ...p, companyName: undefined }))
                    }}
                    className="pl-9"
                    aria-invalid={!!fieldErrors.companyName}
                  />
                </div>
                {fieldErrors.companyName && <p className="text-sm text-destructive">{fieldErrors.companyName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                 <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="contactNumber"
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) => {
                      setFormData({ ...formData, contactNumber: e.target.value })
                      if (fieldErrors.contactNumber) setFieldErrors((p) => ({ ...p, contactNumber: undefined }))
                    }}
                    className="pl-9"
                    aria-invalid={!!fieldErrors.contactNumber}
                  />
                </div>
                {fieldErrors.contactNumber && <p className="text-sm text-destructive">{fieldErrors.contactNumber}</p>}
              </div>
            </CardContent>
          </Card>
          <div className="mt-6">
            <Button onClick={handleSubmit} disabled={loading} className="w-full">
              {loading ? "Saving..." : "Complete Profile"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
