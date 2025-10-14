// src/components/owner-dashboard/ListingForm.tsx
import { useEffect, useRef, useState } from "react";
import { X, Plus } from "lucide-react";
import { PropertyData } from "@/types/property";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { PutBlobResult } from "@vercel/blob";
import Image from "next/image";

// Helper to format Date/Timestamp to YYYY-MM-DD for date inputs
const formatDateForInput = (date?: string | Date) => {
  if (!date) {
    // no date passed, use current date
    return new Date().toISOString().split("T")[0];
  }

  const d = new Date(date);

  if (isNaN(d.getTime())) {
    // date is invalid, fallback to current date or empty string
    return new Date().toISOString().split("T")[0];
  }

  return d.toISOString().split("T")[0];
};

// This represents the data structure managed by the form's state.
// It matches the shape of data we need to submit.
type ListingFormData = Omit<
  PropertyData,
  "id" | "createdAt" | "ownerId" | "ratings"
>;

const coordinateInputPattern = /^\s*-?\d*(\.\d*)?\s*$/;

const buildInitialFormData = (initialData?: PropertyData): ListingFormData => ({
  title: initialData?.title || "",
  description: initialData?.description || "",
  address: {
    street: initialData?.address?.street || "",
    city: initialData?.address?.city || "",
    postalCode: initialData?.address?.postalCode || "",
  },
  rent: {
    amount: initialData?.rent?.amount || 0,
    currency: initialData?.rent?.currency || "USD",
    period: initialData?.rent?.period || "monthly",
  },
  propertyType: initialData?.propertyType || "Apartment",
  totalRooms: initialData?.totalRooms || 1,
  totalBathrooms: initialData?.totalBathrooms || 1,
  size: initialData?.size || 0,
  maxOccupancy: initialData?.maxOccupancy || 1,
  amenities: initialData?.amenities || [],
  photos: initialData?.photos || [],
  leaseTerms: {
    minDuration: initialData?.leaseTerms?.minDuration || 6,
    moveInDate: initialData?.leaseTerms?.moveInDate || new Date(),
    cancellationPolicy: initialData?.leaseTerms?.cancellationPolicy || "",
    deposit: initialData?.leaseTerms?.deposit || 0,
  },
  rules: {
    smokingAllowed: initialData?.rules?.smokingAllowed ?? false,
    petsAllowed: initialData?.rules?.petsAllowed ?? false,
  },
  utilitiesIncluded: initialData?.utilitiesIncluded || [],
  isAvailable: initialData?.isAvailable ?? true,
  geoLocation: {
    type: "Point",
    coordinates: [
      initialData?.geoLocation?.coordinates?.[0] ?? 0,
      initialData?.geoLocation?.coordinates?.[1] ?? 0,
    ] as [number, number],
  },
});

interface ListingFormProps {
  initialData?: PropertyData; // Changed from 'listing' for clarity
  onSubmit: (data: ListingFormData) => void;
  onCancel: () => void;
}

export function ListingForm({
  initialData,
  onSubmit,
  onCancel,
}: ListingFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const initialFormState = buildInitialFormData(initialData);
  const [formData, setFormData] = useState<ListingFormData>(initialFormState);
  const [longitudeInput, setLongitudeInput] = useState<string>(
    initialFormState.geoLocation.coordinates[0].toString()
  );
  const [latitudeInput, setLatitudeInput] = useState<string>(
    initialFormState.geoLocation.coordinates[1].toString()
  );

  const [newAmenity, setNewAmenity] = useState("");
  const [newUtility, setNewUtility] = useState("");

  useEffect(() => {
    const nextState = buildInitialFormData(initialData);
    setFormData(nextState);
    setLongitudeInput(nextState.geoLocation.coordinates[0].toString());
    setLatitudeInput(nextState.geoLocation.coordinates[1].toString());
  }, [initialData]);

  const handleLatitudeChange = (rawValue: string) => {
    if (rawValue === "" || coordinateInputPattern.test(rawValue)) {
      setLatitudeInput(rawValue);

      const parsed = Number.parseFloat(rawValue.trim());
      if (Number.isFinite(parsed)) {
        setFormData((prev) => ({
          ...prev,
          geoLocation: {
            ...prev.geoLocation,
            coordinates: [prev.geoLocation.coordinates[0], parsed],
          },
        }));
      }
    }
  };

  const handleLongitudeChange = (rawValue: string) => {
    if (rawValue === "" || coordinateInputPattern.test(rawValue)) {
      setLongitudeInput(rawValue);

      const parsed = Number.parseFloat(rawValue.trim());
      if (Number.isFinite(parsed)) {
        setFormData((prev) => ({
          ...prev,
          geoLocation: {
            ...prev.geoLocation,
            coordinates: [parsed, prev.geoLocation.coordinates[1]],
          },
        }));
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    const newUrls = newFiles.map((file) => URL.createObjectURL(file));

    setPhotoFiles((prev) => [...prev, ...newFiles]);
    setPhotoUrls((prev) => [...prev, ...newUrls]);

    event.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (photoFiles.length === 0) {
      alert("Please upload at least one photo.");
      return;
    }

    try {
      const uploadedUrls: string[] = [];

      const parsedLongitude = Number.parseFloat(longitudeInput.trim());
      const parsedLatitude = Number.parseFloat(latitudeInput.trim());

      if (!Number.isFinite(parsedLongitude) || parsedLongitude < -180 || parsedLongitude > 180) {
        alert("Please enter a valid longitude between -180 and 180.");
        return;
      }

      if (!Number.isFinite(parsedLatitude) || parsedLatitude < -90 || parsedLatitude > 90) {
        alert("Please enter a valid latitude between -90 and 90.");
        return;
      }

      for (const file of photoFiles) {
        const response = await fetch(
          `/api/image/upload?filename=${file.name}`,
          {
            method: "POST",
            body: file,
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }

        const newBlob = (await response.json()) as PutBlobResult;
        uploadedUrls.push(newBlob.url);
      }

      const updatedFormData = {
        ...formData,
        geoLocation: {
          ...formData.geoLocation,
          coordinates: [parsedLongitude, parsedLatitude] as [number, number],
        },
        photos: [...formData.photos, ...uploadedUrls],
      };

      setFormData(updatedFormData);
      setLongitudeInput(parsedLongitude.toString());
      setLatitudeInput(parsedLatitude.toString());
      onSubmit(updatedFormData); // pass the updated object
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload one or more photos.");
    }
  };

  // Generic handler for adding items to an array in formData
  const handleAddItem = (
    item: string,
    listName: "amenities" | "utilitiesIncluded"
  ) => {
    if (item.trim() && !formData[listName].includes(item.trim())) {
      setFormData((prev) => ({
        ...prev,
        [listName]: [...prev[listName], item.trim()],
      }));
      return true;
    }
    return false;
  };

  // Generic handler for removing items
  const handleRemoveItem = (
    itemToRemove: string,
    listName: "amenities" | "utilitiesIncluded"
  ) => {
    setFormData((prev) => ({
      ...prev,
      [listName]: prev[listName].filter((item) => item !== itemToRemove),
    }));
  };

  return (
    <div className="bg-card rounded-lg border p-6 animate-fade-in">
      <h2 className="text-2xl font-bold mb-4">
        {initialData ? "Edit Listing" : "Add New Listing"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* === Basic Information === */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-medium text-primary">
            Basic Information
          </h3>
          <div>
            <Label className="block text-sm font-medium mb-2">
              Property Title *
            </Label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((p) => ({ ...p, title: e.target.value }))
              }
              className="w-full input-style"
              placeholder="Modern 2-Bedroom Apt near Campus"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Description *
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full input-style min-h-[100px]"
              placeholder="Describe your property, features..."
              required
            />
          </div>
        </div>

        {/* === Address === */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-medium text-primary">Address</h3>
          <div>
            <Label className="block text-sm font-medium mb-2">
              Street Address *
            </Label>
            <Input
              type="text"
              value={formData.address.street}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  address: { ...p.address, street: e.target.value },
                }))
              }
              className="w-full input-style"
              placeholder="123 University Ave"
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label className="block text-sm font-medium mb-2">City *</Label>
              <Input
                type="text"
                value={formData.address.city}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    address: { ...p.address, city: e.target.value },
                  }))
                }
                className="w-full input-style"
                placeholder="South Tangerang"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Postal Code *
              </Label>
              <Input
                type="text"
                value={formData.address.postalCode}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    address: { ...p.address, postalCode: e.target.value },
                  }))
                }
                className="w-full input-style"
                placeholder="15310"
                required
              />
            </div>
          </div>
        </div>

        {/* === Property & Rent Details === */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-medium text-primary">
            Property & Rent Details
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label className="block text-sm font-medium mb-2">
                Property Type *
              </Label>
              <Select
                value={formData.propertyType}
                onValueChange={(value) =>
                  setFormData((p) => ({ ...p, propertyType: value }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a property type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Apartment">Apartment</SelectItem>
                  <SelectItem value="House">House</SelectItem>
                  <SelectItem value="Dorm Room">Dorm Room</SelectItem>
                  <SelectItem value="Studio">Studio</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Total Rooms *
              </Label>
              <Input
                type="number"
                min="1"
                value={formData.totalRooms}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    totalRooms: Number(e.target.value),
                  }))
                }
                className="w-full input-style"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Total Bathrooms *
              </Label>
              <Input
                type="number"
                min="1"
                value={formData.totalBathrooms}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    totalBathrooms: Number(e.target.value),
                  }))
                }
                className="w-full input-style"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Max Occupancy *
              </Label>
              <Input
                type="number"
                min="1"
                value={formData.maxOccupancy}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    maxOccupancy: Number(e.target.value),
                  }))
                }
                className="w-full input-style"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Size (sqm)
              </Label>
              <Input
                type="number"
                min="0"
                value={formData.size}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, size: Number(e.target.value) }))
                }
                className="w-full input-style"
                placeholder="70"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Rent Amount *
              </Label>
              <Input
                type="number"
                min="0"
                value={formData.rent.amount}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    rent: { ...p.rent, amount: Number(e.target.value) },
                  }))
                }
                className="w-full input-style"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Currency *
              </Label>
              <Select
                value={formData.rent.currency}
                onValueChange={(value) =>
                  setFormData((p) => ({
                    ...p,
                    rent: { ...p.rent, currency: value },
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="IDR">IDR</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">Period *</Label>
              <Select
                value={formData.rent.period}
                onValueChange={(value: "monthly" | "yearly") =>
                  setFormData((p) => ({
                    ...p,
                    rent: {
                      ...p.rent,
                      period: value,
                    },
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select rent period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* === Lease Terms === */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-medium text-primary">Lease Terms</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label className="block text-sm font-medium mb-2">
                Min. Duration (Months) *
              </Label>
              <Input
                type="number"
                min="1"
                value={formData.leaseTerms.minDuration}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    leaseTerms: {
                      ...p.leaseTerms,
                      minDuration: Number(e.target.value),
                    },
                  }))
                }
                className="w-full input-style"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Security Deposit *
              </Label>
              <Input
                type="number"
                min="0"
                value={formData.leaseTerms.deposit}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    leaseTerms: {
                      ...p.leaseTerms,
                      deposit: Number(e.target.value),
                    },
                  }))
                }
                className="w-full input-style"
                required
              />
            </div>
            <div>
              {/* to do: change this to shadcn */}
              <Label className="block text-sm font-medium mb-2">
                Move-in Date *
              </Label>
              <Input
                type="date"
                value={formatDateForInput(formData.leaseTerms.moveInDate)}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    leaseTerms: {
                      ...p.leaseTerms,
                      moveInDate: new Date(e.target.value), // convert string to Timestamp
                    },
                  }))
                }
                className="w-full input-style"
                required
              />
            </div>
          </div>
          <div>
            <Label className="block text-sm font-medium mb-2">
              Cancellation Policy
            </Label>
            <Textarea
              value={formData.leaseTerms.cancellationPolicy}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  leaseTerms: {
                    ...p.leaseTerms,
                    cancellationPolicy: e.target.value,
                  },
                }))
              }
              className="w-full input-style min-h-[80px]"
              placeholder="e.g., 30-day notice required..."
            />
          </div>
        </div>

        {/* === Features & Rules === */}
        <div className="grid gap-8 md:grid-cols-2 border-b pb-6">
          {/* Amenities */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-primary">Amenities</h3>
            <div className="flex gap-2">
              <Input
                type="text"
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                className="flex-1 input-style"
                placeholder="e.g., WiFi, AC, Kitchen"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (handleAddItem(newAmenity, "amenities"))
                      setNewAmenity("");
                  }
                }}
              />
              <Button
                type="button"
                onClick={() => {
                  if (handleAddItem(newAmenity, "amenities")) setNewAmenity("");
                }}
                className="btn-secondary"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.amenities.map((item) => (
                  <div key={item} className="tag">
                    {item}
                    <Button
                      type="button"
                      onClick={() => handleRemoveItem(item, "amenities")}
                      className="ml-1"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Utilities Included */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-primary">
              Utilities Included
            </h3>
            <div className="flex gap-2">
              <Input
                type="text"
                value={newUtility}
                onChange={(e) => setNewUtility(e.target.value)}
                className="flex-1 input-style"
                placeholder="e.g., Water, Electricity"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (handleAddItem(newUtility, "utilitiesIncluded"))
                      setNewUtility("");
                  }
                }}
              />
              <Button
                type="button"
                onClick={() => {
                  if (handleAddItem(newUtility, "utilitiesIncluded"))
                    setNewUtility("");
                }}
                className="btn-secondary"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.utilitiesIncluded.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.utilitiesIncluded.map((item) => (
                  <div key={item} className="tag">
                    {item}
                    <Button
                      type="button"
                      onClick={() =>
                        handleRemoveItem(item, "utilitiesIncluded")
                      }
                      className="ml-1"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* House Rules */}
          <div className="space-y-3 col-span-1 md:col-span-2">
            <h3 className="text-lg font-medium text-primary">House Rules</h3>
            <div className="flex items-center gap-6">
              <Label className="flex items-center gap-2 cursor-pointer">
                {/* to do: change to shadcn */}
                <Input
                  type="checkbox"
                  checked={formData.rules.petsAllowed}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      rules: { ...p.rules, petsAllowed: e.target.checked },
                    }))
                  }
                  className="h-4 w-4"
                />
                <span>Pets Allowed</span>
              </Label>
              <Label className="flex items-center gap-2 cursor-pointer">
                {/* to do: change to shadcn */}
                <Input
                  type="checkbox"
                  checked={formData.rules.smokingAllowed}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      rules: { ...p.rules, smokingAllowed: e.target.checked },
                    }))
                  }
                  className="h-4 w-4"
                />
                <span>Smoking Allowed</span>
              </Label>
            </div>
          </div>
        </div>

        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-medium text-primary">Property Photos</h3>
          <p className="text-sm text-muted-foreground">
            Add URLs of your property photos. The first image will be used as
            the primary photo.
          </p>
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              multiple // <-- This is the key change
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              Add Photo
            </Button>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            {photoUrls.map((url, index) => (
              <div
                key={index}
                className="relative aspect-video rounded-lg overflow-hidden border max-w-xs"
              >
                <Image
                  src={url}
                  alt={`Property photo ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-medium text-primary">Property Photos</h3>
          <p className="text-sm text-muted-foreground">
            Add URLs of your property photos. The first image will be used as
            the primary photo.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label className="block text-sm font-medium mb-2">Latitude</Label>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="e.g., 34.0522"
                value={latitudeInput}
                onChange={(e) => handleLatitudeChange(e.target.value)}
                className="w-full input-style"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-medium mb-2">
                Longitude
              </Label>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="e.g., -118.2437"
                value={longitudeInput}
                onChange={(e) => handleLongitudeChange(e.target.value)}
                className="w-full input-style"
                required
              />
            </div>
          </div>
        </div>

        {/* === Status === */}
        <div className="flex items-center justify-between p-4 border rounded-lg bg-background">
          <div>
            <Label className="block font-medium">Listing Availability</Label>
            <div className="text-sm text-muted-foreground">
              {formData.isAvailable
                ? "Visible to students"
                : "Hidden from search"}
            </div>
          </div>
          <Label className="relative inline-flex items-center cursor-pointer">
            <Input
              type="checkbox"
              checked={formData.isAvailable}
              onChange={(e) =>
                setFormData((p) => ({ ...p, isAvailable: e.target.checked }))
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </Label>
        </div>

        {/* === Form Actions === */}
        <div className="flex gap-3 justify-end pt-4">
          <Button
            type="button"
            onClick={onCancel}
            className="btn-secondary px-6 py-2"
          >
            Cancel
          </Button>
          <Button type="submit" className="btn-primary px-6 py-2">
            {initialData ? "Update Listing" : "Create Listing"}
          </Button>
        </div>
      </form>
    </div>
  );
}
