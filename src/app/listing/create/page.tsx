"use client"
import { format } from "date-fns";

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
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar as CalendarIcon, Check, ArrowLeft } from "lucide-react";
import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import Link from "next/link";

// --- FORM DATA STATE INTERFACE ---
interface ListingFormData {
  propertyAddress: string;
  rentPerPerson: string;
  moveInDate?: Date;
  totalOccupants: string;
  roommatesNeeded: string;
  genderPreference: string;
  propertyDescription: string;
  amenities: string[];
  photos: File[];
  aboutYou: string;
}

// Helper data
const allAmenities = [
  "Wi-Fi",
  "In-unit Laundry",
  "Parking",
  "Gym Access",
  "Air Conditioning",
  "Dishwasher",
  "Furnished",
];

export default function CreateListingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ListingFormData>({
    propertyAddress: "",
    rentPerPerson: "",
    totalOccupants: "3",
    roommatesNeeded: "2",
    genderPreference: "co-ed",
    propertyDescription: "",
    amenities: [],
    photos: [],
    aboutYou: "",
  });

  const handleNext = () => setStep((prev) => prev + 1);
  const handleBack = () => setStep((prev) => prev - 1);

  const handleAmenityChange = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const StepIndicator = () => (
    <div className="flex justify-center items-center space-x-4 mb-8">
      {[1, 2, 3, 4].map((s) => (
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
          {s < 4 && (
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
            <div className="space-y-2">
              <Label htmlFor="address">Property Address</Label>
              <Input
                id="address"
                placeholder="e.g., 123 University Ave, Los Angeles, CA"
                value={formData.propertyAddress}
                onChange={(e) =>
                  setFormData({ ...formData, propertyAddress: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rent">Monthly Rent (per person)</Label>
                <Input
                  id="rent"
                  type="number"
                  placeholder="$1200"
                  value={formData.rentPerPerson}
                  onChange={(e) =>
                    setFormData({ ...formData, rentPerPerson: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Move-in Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.moveInDate ? (
                        format(formData.moveInDate, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.moveInDate}
                      onSelect={(date) =>
                        setFormData({ ...formData, moveInDate: date })
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </CardContent>
        );
      case 2:
        return (
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>How many people will live in the unit in total?</Label>
              <RadioGroup
                value={formData.totalOccupants}
                onValueChange={(value) =>
                  setFormData({ ...formData, totalOccupants: value })
                }
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2" id="t2" />
                  <Label htmlFor="t2">2</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3" id="t3" />
                  <Label htmlFor="t3">3</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="4" id="t4" />
                  <Label htmlFor="t4">4</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="5" id="t5" />
                  <Label htmlFor="t5">5+</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-3">
              <Label>How many new roommates are you looking for?</Label>
              <RadioGroup
                value={formData.roommatesNeeded}
                onValueChange={(value) =>
                  setFormData({ ...formData, roommatesNeeded: value })
                }
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1" id="r1" />
                  <Label htmlFor="r1">1</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2" id="r2" />
                  <Label htmlFor="r2">2</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3" id="r3" />
                  <Label htmlFor="r3">3</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="4" id="r4" />
                  <Label htmlFor="r4">4</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-3">
              <Label>Roommate Gender Preference</Label>
              <RadioGroup
                value={formData.genderPreference}
                onValueChange={(value) =>
                  setFormData({ ...formData, genderPreference: value })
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
                  <RadioGroupItem value="co-ed" id="g-coed" />
                  <Label htmlFor="g-coed">Co-ed/Any</Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        );
      case 3:
        return (
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="description">About the Place</Label>
              <Textarea
                id="description"
                placeholder="Describe the apartment, the neighborhood, and the general vibe..."
                value={formData.propertyDescription}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    propertyDescription: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Amenities</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {allAmenities.map((amenity) => (
                  <div key={amenity} className="flex items-center space-x-2">
                    <Checkbox
                      id={amenity}
                      checked={formData.amenities.includes(amenity)}
                      onCheckedChange={() => handleAmenityChange(amenity)}
                    />
                    <Label htmlFor={amenity} className="font-normal">
                      {amenity}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        );
      case 4:
        return (
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="about-you">About You / Your Group</Label>
              <Textarea
                id="about-you"
                rows={6}
                placeholder="Tell potential roommates about yourself. Are you studious, social, clean? What are your hobbies and what kind of roommate are you looking for?"
                value={formData.aboutYou}
                onChange={(e) =>
                  setFormData({ ...formData, aboutYou: e.target.value })
                }
              />
            </div>
          </CardContent>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-muted/40 min-h-screen">
      {/* Header */}
      <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-primary">
            Dormate
          </Link>
          <Button variant="default">Logout</Button>
        </div>
      </header>

      {/* Form Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <StepIndicator />
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {
                  [
                    "Property Details",
                    "Roommate Setup",
                    "About the Place",
                    "About You",
                  ][step - 1]
                }
              </CardTitle>
              <CardDescription>
                {
                  [
                    "Tell us about the property you have secured.",
                    "Specify the living arrangement and who you're looking for.",
                    "Highlight the best features of your future home.",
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
            {step < 4 ? (
              <Button onClick={handleNext}>Next</Button>
            ) : (
              <Button
                onClick={() =>
                  alert("Listing Published! (See console for data)")
                }
              >
                Publish Listing
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
