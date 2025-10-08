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
      <div className="space-y-6">
        <div>
          <h3 className="font-semibold mb-2">Price Range</h3>
          <Slider
            min={priceBounds[0]}
            max={priceBounds[1]}
            step={50}
            value={priceRange}
            onValueChange={(v) => setPriceRange(v as [number, number])}
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-1">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}+</span>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Property Type</h3>
          <Select
            value={propertyType}
            onValueChange={(v) => setPropertyType(v)}
          >
            <SelectTrigger>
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

        <div>
          <h3 className="font-semibold mb-2">Amenities</h3>
          <div className="flex flex-row gap-4 flex-wrap">
            {amenitiesList.map((a) => (
              <div key={a} className="flex items-center space-x-2">
                <Checkbox
                  id={a}
                  checked={selectedAmenities.includes(a)}
                  onCheckedChange={() => handleAmenityToggle(a)}
                />
                <label htmlFor={a} className="text-sm font-medium capitalize">
                  {a}
                </label>
              </div>
            ))}
          </div>
        </div>

        <Button
          className="w-full"
          variant="secondary"
          onClick={() => {
            setSearchQuery("");
            setPropertyType("any");
            setSelectedAmenities([]);
            setPriceRange(priceBounds);
          }}
        >
          Reset Filters
        </Button>
      </div>
    );
  };

  return (
    <div className="bg-background text-foreground flex flex-col h-screen">
      {/* Header with Search Bar */}
      <Navigation
        showSearch={true}
        searchPlaceholder="Search by University, City, or Address..."
        onSearchChange={setSearchQuery}
      />

      <Link href="/user/dashboard">
        <Button variant="ghost" size="sm" className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </Link>

      {/* Main Layout */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar (Filters & Listings) */}
        <aside className="w-full lg:w-[450px] xl:w-[550px] border-r flex flex-col">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-xl font-bold">Search Results</h2>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filter Listings</SheetTitle>
                </SheetHeader>
                <div className="p-4">
                  <Filters />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Filters (desktop) */}
          <div className="p-4 border-b hidden lg:block">
            <Filters />
          </div>

          {/* Property listings */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {loading ? (
              <p>Loading properties...</p>
            ) : filteredProperties.length === 0 ? (
              <p>No properties found.</p>
            ) : (
              filteredProperties.map((property) => (
                <Link key={property.id} href={`/housing/${property.id}`}>
                  <Card
                    className="overflow-hidden cursor-pointer transition-all hover:shadow-lg"
                    onMouseEnter={() => setHoveredListingId(property.id)}
                    onMouseLeave={() => setHoveredListingId(null)}
                  >
                    <div className="flex">
                      <div className="w-1/3">
                        <img
                          src={property.photos?.[0] || "/room.jpg"}
                          alt={property.title}
                          width={150}
                          height={150}
                          className="object-cover h-full w-full"
                        />
                      </div>
                      <div className="w-2/3 p-4">
                        <h3 className="font-bold text-lg">{property.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {property.address.street}, {property.address.city}
                        </p>
                        <div className="flex items-center space-x-4 text-sm mt-2">
                          <span>{property.totalRooms} bed</span>
                          <span>{property.totalBathrooms} bath</span>
                        </div>
                        <p className="text-lg font-semibold text-primary mt-2">
                          ${property.rent.amount}
                          <span className="text-sm font-normal text-muted-foreground">
                            /{property.rent.period}
                          </span>
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </aside>

        {/* Map Section */}
        <section className="flex-1 h-full hidden lg:block">
          <MapView
            listings={filteredProperties.map((p) => ({
              id: p.id,
              title: p.title,
              coordinates: [
                p.geoLocation.coordinates[1],
                p.geoLocation.coordinates[0],
              ],
            }))}
            hoveredListingId={hoveredListingId}
          />
        </section>
      </main>
    </div>
  );
}
