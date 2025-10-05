"use client";

import { useState, Fragment, use } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Check } from "lucide-react";

import Navigation from "@/components/ui/nav";
import { createGroup } from "@/firebase/services/group";
import { useAuth } from "@/context/AuthContext";
import { GroupData } from "@/types/group";

interface GroupPreferences {
  gender: "Male" | "Female" | "Any";
  smoking: "Yes" | "No";
  pets: "Yes" | "No";
}

interface ListingFormData {
  propertyId: string;
  creatorId: string;
  groupName: string;
  maxSize: number;
  roommatesNeeded: number;
  description: string;
  status: "forming" | "full" | "applied";
  preferences: GroupPreferences;
}

export default function CreateListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const auth = useAuth();
  const { id } = use(params);

  // Inside your component, before the return statement:

  const handleSubmit = async () => {
    // Basic validation example:
    if (!formData.maxSize || formData.maxSize < 1) {
      alert("Please select the total number of people living in the unit.");
      setStep(1);
      return;
    }
    if (!formData.roommatesNeeded || formData.roommatesNeeded < 1) {
      alert("Please select how many new roommates you are looking for.");
      setStep(1);
      return;
    }
    if (!formData.description.trim()) {
      alert("Please provide a description about you or your group.");
      setStep(2);
      return;
    }
    if (!auth.user) {
      return;
    }

    const groupData: Omit<GroupData, "createdAt"> = {
      ...formData,
      creatorId: auth.user?.uid,
      propertyId: id,
      currentSize: formData.maxSize - formData.roommatesNeeded,
    };
    const newProperty = await createGroup(groupData);
    console.log(newProperty);

    // For now, just log and alert success:
    console.log("Submitting listing:", groupData);
    alert("Listing published successfully!");

    // Optionally redirect or reset form
    // router.push('/listings'); // example navigation on success
  };

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ListingFormData>({
    propertyId: "",
    creatorId: "",
    groupName: "",
    maxSize: 0,
    roommatesNeeded: 0,
    description: "",
    status: "forming",
    preferences: {
      gender: "Any",
      smoking: "No",
      pets: "No",
    },
  });

  const handleNext = () => setStep((prev) => Math.min(prev + 1, 2));
  const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));

  const StepIndicator = () => (
    <div className="flex justify-center items-center space-x-4 mb-8">
      {[1, 2].map((s) => (
        <Fragment key={s}>
          <div
            className={`flex items-center justify-center h-10 w-10 rounded-full ${
              step >= s
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {step > s ? <Check /> : s}
          </div>
          {s < 2 && (
            <div
              className={`h-1 w-16 ${step > s ? "bg-primary" : "bg-muted"}`}
            />
          )}
        </Fragment>
      ))}
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>How many people will live in the unit in total?</Label>
              <RadioGroup
                value={String(formData.maxSize)}
                onValueChange={(value) =>
                  setFormData({ ...formData, maxSize: Number(value) })
                }
                className="flex space-x-4"
              >
                {[2, 3, 4].map((num) => (
                  <div key={num} className="flex items-center space-x-2">
                    <RadioGroupItem value={String(num)} id={`t${num}`} />
                    <Label htmlFor={`t${num}`}>{num}</Label>
                  </div>
                ))}
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="5" id="t5" />
                  <Label htmlFor="t5">5</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label>How many new roommates are you looking for?</Label>
              <RadioGroup
                value={String(formData.roommatesNeeded)}
                onValueChange={(value) =>
                  setFormData({ ...formData, roommatesNeeded: Number(value) })
                }
                className="flex space-x-4"
              >
                {[1, 2, 3, 4].map((num) => (
                  <div key={num} className="flex items-center space-x-2">
                    <RadioGroupItem value={String(num)} id={`r${num}`} />
                    <Label htmlFor={`r${num}`}>{num}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label>Roommate Gender Preference</Label>
              <RadioGroup
                value={formData.preferences.gender.toLowerCase()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    preferences: {
                      ...formData.preferences,
                      gender: capitalize(value) as GroupPreferences["gender"],
                    },
                  })
                }
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="g-female" />
                  <Label htmlFor="g-female">All female</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="g-male" />
                  <Label htmlFor="g-male">All male</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="any" id="g-any" />
                  <Label htmlFor="g-any">Co-ed/Any</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label>Smoking Preference</Label>
              <RadioGroup
                value={formData.preferences.smoking.toLowerCase()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    preferences: {
                      ...formData.preferences,
                      smoking: capitalize(value) as GroupPreferences["smoking"],
                    },
                  })
                }
                className="flex space-x-4"
              >
                {["yes", "no"].map((val) => (
                  <div key={val} className="flex items-center space-x-2">
                    <RadioGroupItem value={val} id={`smoking-${val}`} />
                    <Label htmlFor={`smoking-${val}`}>{capitalize(val)}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label>Pets Preference</Label>
              <RadioGroup
                value={formData.preferences.pets.toLowerCase()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    preferences: {
                      ...formData.preferences,
                      pets: capitalize(value) as GroupPreferences["pets"],
                    },
                  })
                }
                className="flex space-x-4"
              >
                {["yes", "no"].map((val) => (
                  <div key={val} className="flex items-center space-x-2">
                    <RadioGroupItem value={val} id={`pets-${val}`} />
                    <Label htmlFor={`pets-${val}`}>{capitalize(val)}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </CardContent>
        );

      case 2:
        return (
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="about-you">About You / Your Group</Label>
              <Textarea
                id="about-you"
                rows={6}
                placeholder="Tell potential roommates about yourself. Are you studious, social, clean? What are your hobbies and what kind of roommate are you looking for?"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
          </CardContent>
        );

      default:
        return null;
    }
  };

  function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return (
    <div className="bg-muted/40 min-h-screen">
      {/* Header */}
      <Navigation />

      {/* Form Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Button
            variant="ghost"
            size="sm"
            className="mb-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <StepIndicator />
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {["Roommate Setup", "About You"][step - 1]}
              </CardTitle>
              <CardDescription>
                {
                  [
                    "Specify the living arrangement and who you're looking for.",
                    "Share a bit about yourself to attract the right people.",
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
            {step < 2 ? (
              <Button onClick={handleNext}>Next</Button>
            ) : (
              <Button onClick={handleSubmit}>Publish Listing</Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
