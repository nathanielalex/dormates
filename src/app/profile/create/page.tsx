// app/profile/create/page.tsx
"use client"

import React, { useState, useRef } from "react"
import Link from "next/link"

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check, ArrowLeft, User, GraduationCap, Home, Smile } from "lucide-react"
import type { PutBlobResult } from "@vercel/blob"
import { updateUser } from "@/firebase/services/users"
import { type StudentData } from "@/types/user"
import { useRouter } from "next/navigation"
import { useAuthGuard } from "@/components/AuthGuard"
import { Loading } from "@/components/Loading"
import { toast } from "sonner"
import { getAvatarImageSrc } from "@/lib/images"

// --- FORM DATA STATE INTERFACE ---
interface ProfileFormData {
  name: string
  university: string
  major: string
  hometown: string
  bio: string
  profilePicture: File | null
  profilePictureUrl: string
  maxBudget: number[]
  leaseDuration: string
  roomType: string
  smoking: string
  pets: string
  quietHours: string
}

export default function CreateProfilePage() {
  const router = useRouter()
  const { user, isAuthorized } = useAuthGuard({ allowedRoles: ["student"] })
  const [step, setStep] = useState(1)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    university: "",
    major: "",
    hometown: "",
    bio: "",
    profilePicture: null,
    profilePictureUrl: "",
    maxBudget: [800],
    leaseDuration: "",
    roomType: "",
    smoking: "No",
    pets: "No",
    quietHours: "10 PM - 8 AM",
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProfileFormData, string>>>({})

  const validateStep = (currentStep: number) => {
    const errs: Partial<Record<keyof ProfileFormData, string>> = {}

    if (currentStep === 1) {
      if (!formData.name.trim()) errs.name = "Full name is required"
      if (!formData.university.trim()) errs.university = "University is required"
      if (!formData.major.trim()) errs.major = "Major is required"
      if (!formData.hometown.trim()) errs.hometown = "Hometown is required"
    } else if (currentStep === 2) {
      if (!formData.profilePicture) errs.profilePicture = "Profile photo is required"
      if (!formData.bio.trim()) errs.bio = "Bio is required"
    } else if (currentStep === 3) {
      if (!formData.leaseDuration) errs.leaseDuration = "Select a lease duration"
      if (!formData.roomType) errs.roomType = "Select a room type"
    } else if (currentStep === 4) {
      if (!formData.smoking) errs.smoking = "Select smoking preference"
      if (!formData.pets) errs.pets = "Select pets preference"
      if (!formData.quietHours) errs.quietHours = "Select quiet hours preference"
    }

    setFieldErrors(errs)
    const isValid = Object.keys(errs).length === 0
    if (!isValid) setError("")
    else setError(null)
    return isValid
  }

  const handleNext = () => {
    if (!validateStep(step)) return
    setStep((prev) => prev + 1)
  }

  const handleBack = () => setStep((prev) => prev - 1)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setFormData((prev) => ({
        ...prev,
        profilePicture: file,
        profilePictureUrl: URL.createObjectURL(file),
      }))
      if (fieldErrors.profilePicture) {
        setFieldErrors((p) => ({ ...p, profilePicture: undefined }))
      }
    }
  }

  const handleSubmit = async () => {
    // Validate step 4 before submitting
    if (!validateStep(4)) return

    setLoading(true)
    setError(null)

    try {
      const updatedData: Partial<StudentData> = {
        name: formData.name,
        university: formData.university,
        major: formData.major,
        hometown: formData.hometown,
        bio: formData.bio,
        housingPreferences: {
          maxBudget: formData.maxBudget[0],
          leaseDuration: Number(formData.leaseDuration),
          roomType: formData.roomType,
        },
        lifestylePreferences: {
          smoking: formData.smoking,
          pets: formData.pets,
          quietHours: formData.quietHours,
        },
      }

      if (!formData.profilePicture) {
        setFieldErrors((p) => ({ ...p, profilePicture: "Profile photo is required" }))
        setError("Profile photo is required.")
        setLoading(false)
        return
      }

      const file = formData.profilePicture;
      const arrayBuffer = await file.arrayBuffer();

      const response = await fetch(`/api/image/upload?filename=${file.name}`, {
        method: "POST",
        headers: {
          "Content-Type": file.type,
        },
        body: arrayBuffer,
      });

      const uploadResult = await response.json();

      if (!response.ok) {
        const message =
          uploadResult &&
          typeof uploadResult === "object" &&
          "error" in uploadResult &&
          typeof (uploadResult as { error?: unknown }).error === "string"
            ? (uploadResult as { error: string }).error
            : "Failed to upload profile photo."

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

      updatedData.profilePictureUrl = (uploadResult as PutBlobResult).url

      if (!user) {
        setError("Please login first")
        setLoading(false)
        return
      }

      await updateUser(user.uid, updatedData)
      toast("Profile updated successfully!")
      setTimeout(() => router.push("/user/dashboard"), 2000)
    } catch (error) {
      console.error("Error submitting profile:", error)
      setError("Failed to update profile. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthorized) return <Loading message="Checking access..." />
  if (loading) return <Loading message="Submitting..."/>

  const StepIndicator = () => (
    <div className="flex justify-center items-center space-x-2 md:space-x-4 mb-8">
      {[
        { step: 1, icon: <User /> },
        { step: 2, icon: <Smile /> },
        { step: 3, icon: <Home /> },
        { step: 4, icon: <GraduationCap /> },
      ].map((s, index, arr) => (
        <React.Fragment key={s.step}>
          <div
            className={`flex items-center justify-center h-10 w-10 rounded-full transition-colors ${
              step >= s.step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {step > s.step ? <Check /> : s.icon}
          </div>
          {index < arr.length - 1 && (
            <div className={`h-1 flex-1 max-w-16 transition-colors ${step > s.step ? "bg-primary" : "bg-muted"}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  )

  const renderStep = () => {
    switch (step) {
      case 1: // Basic Info
        return (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value })
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }))
                }}
                aria-invalid={!!fieldErrors.name}
              />
              {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="university">University</Label>
              <Input
                id="university"
                value={formData.university}
                onChange={(e) => {
                  setFormData({ ...formData, university: e.target.value })
                  if (fieldErrors.university) setFieldErrors((p) => ({ ...p, university: undefined }))
                }}
                aria-invalid={!!fieldErrors.university}
              />
              {fieldErrors.university && <p className="text-sm text-destructive">{fieldErrors.university}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="major">Major</Label>
              <Input
                id="major"
                value={formData.major}
                onChange={(e) => {
                  setFormData({ ...formData, major: e.target.value })
                  if (fieldErrors.major) setFieldErrors((p) => ({ ...p, major: undefined }))
                }}
                aria-invalid={!!fieldErrors.major}
              />
              {fieldErrors.major && <p className="text-sm text-destructive">{fieldErrors.major}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="hometown">Hometown</Label>
              <Input
                id="hometown"
                value={formData.hometown}
                onChange={(e) => {
                  setFormData({ ...formData, hometown: e.target.value })
                  if (fieldErrors.hometown) setFieldErrors((p) => ({ ...p, hometown: undefined }))
                }}
                aria-invalid={!!fieldErrors.hometown}
              />
              {fieldErrors.hometown && <p className="text-sm text-destructive">{fieldErrors.hometown}</p>}
            </div>
          </CardContent>
        )
      case 2: // About You & Photo
        return (
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={getAvatarImageSrc(formData.profilePictureUrl)} />
                <AvatarFallback>
                  <User className="h-10 w-10" />
                </AvatarFallback>
              </Avatar>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                aria-invalid={!!fieldErrors.profilePicture}
              >
                Upload Profile Photo
              </Button>
              {fieldErrors.profilePicture && (
                <p className="text-sm text-destructive mt-1">{fieldErrors.profilePicture}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Your Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell potential roommates a bit about yourself..."
                rows={5}
                value={formData.bio}
                onChange={(e) => {
                  setFormData({ ...formData, bio: e.target.value })
                  if (fieldErrors.bio) setFieldErrors((p) => ({ ...p, bio: undefined }))
                }}
                aria-invalid={!!fieldErrors.bio}
              />
              {fieldErrors.bio && <p className="text-sm text-destructive">{fieldErrors.bio}</p>}
            </div>
          </CardContent>
        )
      case 3: // Housing Preferences
        return (
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>
                Max Monthly Budget: <span className="text-primary font-bold">${formData.maxBudget[0]}</span>
              </Label>
              <Slider
                value={formData.maxBudget}
                onValueChange={(value) => setFormData({ ...formData, maxBudget: value })}
                max={3000}
                step={50}
              />
              {fieldErrors.maxBudget && <p className="text-red-500">{fieldErrors.maxBudget}</p>}
            </div>
            <div className="space-y-3">
              <Label>Ideal Lease Duration</Label>
              <RadioGroup
                value={formData.leaseDuration}
                onValueChange={(v) => {
                  setFormData({ ...formData, leaseDuration: v })
                  if (fieldErrors.leaseDuration) setFieldErrors((p) => ({ ...p, leaseDuration: undefined }))
                }}
                className="flex space-x-4"
                aria-invalid={!!fieldErrors.leaseDuration}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="6" id="6m" />
                  <Label htmlFor="6m">6 Months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="12" id="12m" />
                  <Label htmlFor="12m">12 Months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="flex" id="flex" />
                  <Label htmlFor="flex">Flexible</Label>
                </div>
              </RadioGroup>
              {fieldErrors.leaseDuration && <p className="text-sm text-destructive">{fieldErrors.leaseDuration}</p>}
            </div>
            <div className="space-y-3">
              <Label>Preferred Room Type</Label>
              <RadioGroup
                value={formData.roomType}
                onValueChange={(v) => {
                  setFormData({ ...formData, roomType: v })
                  if (fieldErrors.roomType) setFieldErrors((p) => ({ ...p, roomType: undefined }))
                }}
                className="flex space-x-4"
                aria-invalid={!!fieldErrors.roomType}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Private" id="private" />
                  <Label htmlFor="private">Private</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Shared" id="shared" />
                  <Label htmlFor="shared">Shared</Label>
                </div>
              </RadioGroup>
              {fieldErrors.roomType && <p className="text-sm text-destructive">{fieldErrors.roomType}</p>}
            </div>
          </CardContent>
        )
      case 4: // Lifestyle
        return (
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Smoking</Label>
              <RadioGroup
                value={formData.smoking}
                onValueChange={(v) => setFormData({ ...formData, smoking: v })}
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Yes" id="s-yes" />
                  <Label htmlFor="s-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No" id="s-no" />
                  <Label htmlFor="s-no">No</Label>
                </div>
              </RadioGroup>
              {fieldErrors.smoking && <p className="text-sm text-destructive">{fieldErrors.smoking}</p>}
            </div>
            <div className="space-y-3">
              <Label>Pets</Label>
              <RadioGroup
                value={formData.pets}
                onValueChange={(v) => setFormData({ ...formData, pets: v })}
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Yes" id="p-yes" />
                  <Label htmlFor="p-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No" id="p-no" />
                  <Label htmlFor="p-no">No</Label>
                </div>
              </RadioGroup>
              {fieldErrors.pets && <p className="text-sm text-destructive">{fieldErrors.pets}</p>}
            </div>
            <div className="space-y-2">
              <Label>Ideal Quiet Hours</Label>
              <Select
                value={formData.quietHours}
                onValueChange={(v) => {
                  setFormData({ ...formData, quietHours: v })
                  if (fieldErrors.quietHours) setFieldErrors((p) => ({ ...p, quietHours: undefined }))
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10 PM - 8 AM">10 PM - 8 AM</SelectItem>
                  <SelectItem value="11 PM - 9 AM">11 PM - 9 AM</SelectItem>
                  <SelectItem value="Flexible">Flexible</SelectItem>
                  <SelectItem value="Not important">Not important</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.quietHours && <p className="text-sm text-destructive">{fieldErrors.quietHours}</p>}
            </div>
          </CardContent>
        )
      default:
        return null
    }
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
        <div className="max-w-2xl mx-auto">
          <StepIndicator />
          {error && (
            <p className="text-sm text-destructive mt-4" role="alert">
              {error}
            </p>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {["Your Details", "About You", "Housing Needs", "Lifestyle"][step - 1]}
              </CardTitle>
              <CardDescription>
                {
                  [
                    "Let's start with the basics.",
                    "Help others get to know you.",
                    "Tell us what you're looking for in a home.",
                    "Define your living habits and preferences.",
                  ][step - 1]
                }
              </CardDescription>
            </CardHeader>
            {renderStep()}
          </Card>
          <div className="mt-6 flex justify-between">
            {step > 1 ? (
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            ) : (
              <div />
            )}
            {step < 4 ? (
              <Button onClick={handleNext}>Next</Button>
            ) : (
              <Button onClick={handleSubmit}>Complete Profile</Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
