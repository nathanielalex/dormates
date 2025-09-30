// app/profile/create/page.tsx
"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Check,
  ArrowLeft,
  User,
  GraduationCap,
  Home,
  Smile,
} from "lucide-react";
import { PutBlobResult } from "@vercel/blob";
import { StudentUser, updateUser } from "@/firebase/services/users";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// --- FORM DATA STATE INTERFACE ---
interface ProfileFormData {
  name: string;
  university: string;
  major: string;
  hometown: string;
  bio: string;
  profilePicture: File | null;
  profilePictureUrl: string;
  maxBudget: number[];
  leaseDuration: string;
  roomType: string;
  smoking: string;
  pets: string;
  quietHours: string;
}

export default function CreateProfilePage() {
  const router = useRouter();
  const auth = useAuth();
  const user = auth.user;
  const [step, setStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "Nathaniel Alexander",
    university: "Binus University",
    major: "Computer Science",
    hometown: "South Tangerang",
    bio: "Looking for clean and studious roommates who are also down to explore the city on weekends. I enjoy coding, hiking, and finding the best local coffee.",
    profilePicture: null,
    profilePictureUrl: "",
    maxBudget: [800],
    leaseDuration: "12",
    roomType: "Private",
    smoking: "No",
    pets: "No",
    quietHours: "10 PM - 8 AM",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleNext = () => setStep((prev) => prev + 1);
  const handleBack = () => setStep((prev) => prev - 1);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        profilePicture: file,
        profilePictureUrl: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = async () => {
    //validate user
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const updatedData: Partial<StudentUser> = {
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
      };

      if (!formData.profilePicture) {
        alert("please put profile picture");
        return;
      }

      const response = await fetch(
        `/api/image/upload?filename=${formData.profilePicture.name}`,
        {
          method: "POST",
          body: formData.profilePicture,
        }
      );

      const newBlob = (await response.json()) as PutBlobResult;

      updatedData.profilePictureUrl = newBlob.url;

      if (!user) {
        alert("please login first");
        return;
      }
      await updateUser(user.uid, updatedData);
      setSuccess("Profile updated successfully!");
      setTimeout(() => router.push("/dashboard"), 2000); // Redirect after success

      console.log("Profile successfully submitted:", updatedData);
      alert("Profile successfully created!");
    } catch (error) {
      console.error("Error submitting profile:", error);
      setError("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
              step >= s.step
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {step > s.step ? <Check /> : s.icon}
          </div>
          {index < arr.length - 1 && (
            <div
              className={`h-1 flex-1 max-w-16 transition-colors ${
                step > s.step ? "bg-primary" : "bg-muted"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );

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
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="university">University</Label>
              <Input
                id="university"
                value={formData.university}
                onChange={(e) =>
                  setFormData({ ...formData, university: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="major">Major</Label>
              <Input
                id="major"
                value={formData.major}
                onChange={(e) =>
                  setFormData({ ...formData, major: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hometown">Hometown</Label>
              <Input
                id="hometown"
                value={formData.hometown}
                onChange={(e) =>
                  setFormData({ ...formData, hometown: e.target.value })
                }
              />
            </div>
          </CardContent>
        );
      case 2: // About You & Photo
        return (
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={formData.profilePictureUrl} />
                <AvatarFallback>
                  <User className="h-10 w-10" />
                </AvatarFallback>
              </Avatar>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Profile Photo
              </Button>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Your Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell potential roommates a bit about yourself..."
                rows={5}
                value={formData.bio}
                onChange={(e) =>
                  setFormData({ ...formData, bio: e.target.value })
                }
              />
            </div>
          </CardContent>
        );
      case 3: // Housing Preferences
        return (
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>
                Max Monthly Budget:{" "}
                <span className="text-primary font-bold">
                  ${formData.maxBudget[0]}
                </span>
              </Label>
              <Slider
                value={formData.maxBudget}
                onValueChange={(value) =>
                  setFormData({ ...formData, maxBudget: value })
                }
                max={3000}
                step={50}
              />
            </div>
            <div className="space-y-3">
              <Label>Ideal Lease Duration</Label>
              <RadioGroup
                value={formData.leaseDuration}
                onValueChange={(v) =>
                  setFormData({ ...formData, leaseDuration: v })
                }
                className="flex space-x-4"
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
            </div>
            <div className="space-y-3">
              <Label>Preferred Room Type</Label>
              <RadioGroup
                value={formData.roomType}
                onValueChange={(v) => setFormData({ ...formData, roomType: v })}
                className="flex space-x-4"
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
            </div>
          </CardContent>
        );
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
            </div>
            <div className="space-y-2">
              <Label>Ideal Quiet Hours</Label>
              <Select
                value={formData.quietHours}
                onValueChange={(v) =>
                  setFormData({ ...formData, quietHours: v })
                }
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
            </div>
          </CardContent>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-muted/40 min-h-screen">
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
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {
                  ["Your Details", "About You", "Housing Needs", "Lifestyle"][
                    step - 1
                  ]
                }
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
  );
}
