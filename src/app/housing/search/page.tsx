"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import MapView from "@/components/MapView";
import Navigation from "@/components/ui/nav";
import Link from "next/link";
import { getAllProperties } from "@/firebase/services/property";
import type { Property } from "@/types/property";
import Image from "next/image";

export type DormListing = {
  id: string;
  title: string;
  price: number;
  coordinates: [number, number];
};

export default function SearchAndFilterPage() {
  const [hoveredListingId, setHoveredListingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [priceBounds, setPriceBounds] = useState<[number, number]>([0, 10000]);
  const [propertyType, setPropertyType] = useState<string>("any");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Fetch all properties once on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllProperties();
        setProperties(data);
        setFilteredProperties(data);

        // Dynamically adjust price slider range
        if (data.length > 0) {
          const prices = data.map((p) => p.rent?.amount || 0);
          const min = Math.min(...prices);
          const max = Math.max(...prices);
          setPriceBounds([min, max]);
          setPriceRange([min, max]);
        }
      } catch (error) {
        console.error("Error fetching properties:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Main filtering logic
  useEffect(() => {
    if (!properties.length) return;

    let filtered = [...properties];

    // ✅ Search by title, city, or street
    if (searchQuery.trim()) {
      const lower = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title?.toLowerCase().includes(lower) ||
          p.address?.city?.toLowerCase().includes(lower) ||
          p.address?.street?.toLowerCase().includes(lower)
      );
    }

    // ✅ Price range (only if valid)
    filtered = filtered.filter((p) => {
      const price = p.rent?.amount ?? 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // ✅ Property type
    if (propertyType !== "any") {
      filtered = filtered.filter(
        (p) =>
          p.propertyType &&
          p.propertyType.toLowerCase() === propertyType.toLowerCase()
      );
    }

    // ✅ Amenities (must include all selected)
    if (selectedAmenities.length > 0) {
      filtered = filtered.filter((p) => {
        const propertyAmenities = p.amenities?.map((a) => a.toLowerCase()) || [];
        return selectedAmenities.every((a) =>
          propertyAmenities.includes(a.toLowerCase())
        );
      });
    }

    setFilteredProperties(filtered);
  }, [searchQuery, priceRange, propertyType, selectedAmenities, properties]);

  // Filter UI component
  const Filters = () => {
    const amenitiesList = ["wifi", "laundry", "parking", "gym"];

    const handleAmenityToggle = (amenity: string) => {
      setSelectedAmenities((prev) =>
        prev.includes(amenity)
          ? prev.filter((a) => a !== amenity)
          : [...prev, amenity]
      );
    };

    return (
      <div className="flex items-center gap-6">
        <div className="flex-1 min-w-[180px] max-w-[220px]">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Price Range
          </label>
          <Slider
            min={priceBounds[0]}
            max={priceBounds[1]}
            step={50}
            value={priceRange}
            onValueChange={(v) => setPriceRange(v as [number, number])}
            className="mb-1"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>IDR {priceRange[0].toLocaleString()}</span>
            <span>IDR {priceRange[1].toLocaleString()}</span>
          </div>
        </div>

        <div className="min-w-[130px]">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Type
          </label>
          <Select
            value={propertyType}
            onValueChange={(v) => setPropertyType(v)}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              <SelectItem value="apartment">Apartment</SelectItem>
              <SelectItem value="house">House</SelectItem>
              <SelectItem value="dorm">Dorm</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Amenities
          </label>
          <div className="flex items-center gap-4">
            {amenitiesList.map((a) => (
              <div key={a} className="flex items-center space-x-1.5">
                <Checkbox
                  id={a}
                  checked={selectedAmenities.includes(a)}
                  onCheckedChange={() => handleAmenityToggle(a)}
                  className="h-3.5 w-3.5"
                />
                <label htmlFor={a} className="text-xs capitalize cursor-pointer">
                  {a}
                </label>
              </div>
            ))}
          </div>
        </div>

        <Button
          className="h-9 px-4 text-xs"
          variant="outline"
          onClick={() => {
            setSearchQuery("");
            setPropertyType("any");
            setSelectedAmenities([]);
            setPriceRange(priceBounds);
          }}
        >
          Reset
        </Button>
      </div>
    );
  };

  return (
    <div className="flex h-screen flex-col bg-muted/20 text-foreground overflow-hidden">
      <Navigation
        showSearch={true}
        searchPlaceholder="Search by University, City, or Address..."
        onSearchChange={setSearchQuery}
      />

      {/* Filters Bar */}
      <div className="border-b bg-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/user/dashboard">
              <Button variant="ghost" size="sm" className="shrink-0">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            </Link>

            {/* Desktop Filters */}
            <div className="hidden flex-1 lg:block">
              <Filters />
            </div>

            {/* Mobile Filter Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="ml-auto lg:hidden">
                  <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-md">
                <SheetHeader>
                  <SheetTitle>Refine Your Search</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-6">
                  <Filters />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-hidden">
        <div className="mx-auto flex h-full w-full flex-col px-4 pb-4 pt-4 sm:px-6 lg:px-8">

          {/* Mobile map - shows on smaller screens */}
          <div className="mb-4 lg:hidden">
            <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
              <div className="h-[280px]">
                <MapView
                  listings={filteredProperties.map((p) => ({
                    id: p.id,
                    title: p.title || "Listing",
                    price: p.rent?.amount ?? 0,
                    coordinates: [
                      p.geoLocation.coordinates[1],
                      p.geoLocation.coordinates[0],
                    ],
                  }))}
                  hoveredListingId={hoveredListingId}
                />
              </div>
            </div>
          </div>

          {/* Main layout: 40% left (listings) / 60% right (map) */}
          <div className="flex flex-1 gap-3 overflow-hidden">
            {/* Left side: Listings - 40% width */}
            <div className="flex w-full flex-col overflow-hidden lg:w-[40%]">
              {/* Listings Section - Scrollable */}
              <div className="flex flex-1 flex-col overflow-hidden rounded-xl border bg-background shadow-sm">
                <div className="border-b px-3 py-2">
                  <p className="text-sm font-semibold text-foreground">
                    {loading
                      ? "Loading listings..."
                      : `${filteredProperties.length} place${
                          filteredProperties.length === 1 ? "" : "s"
                        } found`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {selectedAmenities.length > 0
                      ? `Matching ${selectedAmenities.length} amenit${
                          selectedAmenities.length > 1 ? "ies" : "y"
                        }.`
                      : searchQuery
                      ? `Results for "${searchQuery}".`
                      : "Sorted by relevance. Adjust filters to refine."}
                  </p>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-3">
                  {loading ? (
                    <p className="text-sm text-muted-foreground">Loading properties...</p>
                  ) : filteredProperties.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                      No properties match your current filters.
                    </div>
                  ) : (
                    filteredProperties.map((property) => {
                      const rentAmount = property.rent?.amount ?? 0;
                      const rentPeriod = property.rent?.period ?? "month";
                      const propertyTypeLabel = property.propertyType || "Listing";
                      const amenitiesPreview = property.amenities?.slice(0, 3) ?? [];
                      const remainingAmenities = Math.max(
                        (property.amenities?.length ?? 0) - amenitiesPreview.length,
                        0
                      );

                      return (
                        <Link key={property.id} href={`/housing/${property.id}`}>
                          <Card
                            className="group overflow-hidden border-muted/40 bg-background transition-all hover:border-primary/50 hover:shadow-lg"
                            onMouseEnter={() => setHoveredListingId(property.id)}
                            onMouseLeave={() => setHoveredListingId(null)}
                          >
                            <div className="flex flex-col gap-2.5 p-3">
                              {/* Property Image */}
                              <div className="relative h-40 w-full overflow-hidden rounded-lg">
                                <Image
                                  src={property.photos?.[0] || "/room.jpg"}
                                  alt={property.title || "Property"}
                                  fill
                                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2.5 py-0.5 text-xs font-medium capitalize text-foreground shadow-sm">
                                  {propertyTypeLabel}
                                </span>
                                {property.isAvailable && (
                                  <span className="absolute right-2 top-2 rounded-full bg-green-500/90 px-2.5 py-0.5 text-xs font-medium text-white shadow-sm">
                                    Available
                                  </span>
                                )}
                              </div>

                              {/* Property Details */}
                              <div className="flex flex-col gap-1.5">
                                {/* Title and Price */}
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="flex-1 text-base font-semibold leading-tight text-foreground">
                                    {property.title}
                                  </h3>
                                  <div className="text-right">
                                    <p className="text-base font-bold text-primary">
                                      IDR {rentAmount.toLocaleString()}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">/{rentPeriod.replace(/ly$/, "")}</p>
                                  </div>
                                </div>

                                {/* Address */}
                                <p className="text-xs text-muted-foreground">
                                  {property.address?.street}, {property.address?.city}
                                </p>

                                {/* Bed/Bath Info */}
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  {property.totalRooms && (
                                    <span className="flex items-center gap-1">
                                      {property.totalRooms} bed{property.totalRooms > 1 ? 's' : ''}
                                    </span>
                                  )}
                                  {property.totalBathrooms && (
                                    <span className="flex items-center gap-1">
                                      {property.totalBathrooms} bath{property.totalBathrooms > 1 ? 's' : ''}
                                    </span>
                                  )}
                                  {property.size && (
                                    <span className="flex items-center gap-1">
                                      {property.size}m²
                                    </span>
                                  )}
                                </div>

                                {/* Amenities */}
                                {amenitiesPreview.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {amenitiesPreview.map((amenity) => (
                                      <span
                                        key={`${property.id}-${amenity}`}
                                        className="rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize text-muted-foreground"
                                      >
                                        {amenity}
                                      </span>
                                    ))}
                                    {remainingAmenities > 0 && (
                                      <span className="text-[10px] font-medium text-primary">
                                        +{remainingAmenities} more
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </Card>
                        </Link>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Right side: Map - 60% width, Desktop only */}
            <div className="hidden flex-1 lg:block lg:w-[60%]">
              <div className="h-full overflow-hidden rounded-xl border bg-background shadow-sm">
                <MapView
                  listings={filteredProperties.map((p) => ({
                    id: p.id,
                    title: p.title || "Listing",
                    price: p.rent?.amount ?? 0,
                    coordinates: [
                      p.geoLocation.coordinates[1],
                      p.geoLocation.coordinates[0],
                    ],
                  }))}
                  hoveredListingId={hoveredListingId}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
