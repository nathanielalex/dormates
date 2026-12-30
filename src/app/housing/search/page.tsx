"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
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
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { ArrowLeft, SlidersHorizontal, Map as MapIcon, List as ListIcon } from "lucide-react";
import dynamic from "next/dynamic";
export type { DormListing } from "@/components/MapView";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-muted/20 text-sm text-muted-foreground">
      Loading map...
    </div>
  ),
});
import Navigation from "@/components/ui/nav";
import Link from "next/link";
import { getAllProperties } from "@/firebase/services/property";
import type { Property } from "@/types/property";
import Image from "next/image";
import { getPropertyPrimaryImage } from "@/lib/images";
import { formatCurrency, formatRentPeriod } from "@/lib/currency";
import { Loading } from "@/components/Loading";

function SearchAndFilterContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [hoveredListingId, setHoveredListingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [mobileViewMode, setMobileViewMode] = useState<"list" | "map">("list");

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [priceBounds, setPriceBounds] = useState<[number, number]>([0, 10000]);
  const [propertyType, setPropertyType] = useState<string>("any");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllProperties();
        setProperties(data);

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

  const filteredProperties = useMemo(() => {
    if (!properties.length) return [];

    let filtered = [...properties];

    if (searchQuery.trim()) {
      const lower = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title?.toLowerCase().includes(lower) ||
          p.address?.city?.toLowerCase().includes(lower) ||
          p.address?.street?.toLowerCase().includes(lower)
      );
    }

    filtered = filtered.filter((p) => {
      const price = p.rent?.amount ?? 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    if (propertyType !== "any") {
      filtered = filtered.filter(
        (p) =>
          p.propertyType &&
          p.propertyType.toLowerCase() === propertyType.toLowerCase()
      );
    }

    if (selectedAmenities.length > 0) {
      filtered = filtered.filter((p) => {
        const propertyAmenities = p.amenities?.map((a) => a.toLowerCase()) || [];
        return selectedAmenities.every((a) =>
          propertyAmenities.includes(a.toLowerCase())
        );
      });
    }

    return filtered;
  }, [searchQuery, priceRange, propertyType, selectedAmenities, properties]);

  const resetFilters = () => {
    setSearchQuery("");
    setPropertyType("any");
    setSelectedAmenities([]);
    setPriceRange(priceBounds);
  };

  // Filter UI Component
  const FilterControls = ({ isMobile = false }) => {
    const amenitiesList = ["wifi", "laundry", "parking", "gym"];

    const handleAmenityToggle = (amenity: string) => {
      setSelectedAmenities((prev) =>
        prev.includes(amenity)
          ? prev.filter((a) => a !== amenity)
          : [...prev, amenity]
      );
    };

    return (
      <div className={`flex ${isMobile ? "flex-col gap-8 px-1" : "flex-row items-center gap-6"}`}>
        <div className={isMobile ? "space-y-4" : "flex-1 min-w-[180px] max-w-[220px]"}>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Price Range (IDR)
          </label>
          <Slider
            min={priceBounds[0]}
            max={priceBounds[1]}
            step={50}
            value={priceRange}
            onValueChange={(v) => setPriceRange(v as [number, number])}
            className="mb-3 py-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground font-medium">
            <span>{priceRange[0].toLocaleString()}</span>
            <span>{priceRange[1].toLocaleString()}</span>
          </div>
        </div>

        <div className={isMobile ? "space-y-4" : "min-w-[130px]"}>
          <label className="text-sm font-semibold text-foreground mb-2 block">
            Type
          </label>
          <Select value={propertyType} onValueChange={setPropertyType}>
            <SelectTrigger className="h-10 text-sm w-full bg-background">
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

        <div className={isMobile ? "space-y-4" : "flex-1 min-w-[200px]"}>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Amenities
          </label>
          <div className={`flex ${isMobile ? "flex-wrap gap-3" : "gap-4"}`}>
            {amenitiesList.map((a) => (
              <div key={a} className="flex items-center space-x-2 bg-secondary/30 border border-border px-3 py-2 rounded-lg transition-colors hover:bg-secondary/50">
                <Checkbox
                  id={isMobile ? `mobile-${a}` : a}
                  checked={selectedAmenities.includes(a)}
                  onCheckedChange={() => handleAmenityToggle(a)}
                  className="h-4 w-4"
                />
                <label htmlFor={isMobile ? `mobile-${a}` : a} className="text-sm capitalize cursor-pointer select-none font-medium">
                  {a}
                </label>
              </div>
            ))}
          </div>
        </div>

        {!isMobile && (
          <Button
            className="h-9 px-4 text-xs ml-auto"
            variant="ghost"
            onClick={resetFilters}
          >
            Reset
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground overflow-hidden">
      <Navigation
        showSearch={true}
        searchPlaceholder="Search by University, City..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Desktop Filters Bar */}
      <div className="hidden lg:block border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/user/dashboard">
              <Button variant="ghost" size="sm" className="shrink-0">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            </Link>
            <div className="flex-1">
              <FilterControls />
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 relative overflow-hidden">
        <div className="flex h-full w-full">
          
          {/* Listings Panel */}
          <div className={`
            w-full lg:w-[450px] xl:w-[550px] flex flex-col bg-background border-r z-0
            ${mobileViewMode === 'map' ? 'hidden lg:flex' : 'flex'}
          `}>
            {/* Mobile Header */}
            <div className="lg:hidden p-4 border-b flex items-center justify-between bg-background sticky top-0 z-10">
               <Link href="/user/dashboard">
                  <Button variant="ghost" size="icon" className="-ml-2">
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
               </Link>
               <span className="font-semibold text-sm">
                 {filteredProperties.length} Results
               </span>
               <div className="w-9"></div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24 lg:pb-4">
              {loading ? (
                <div className="flex justify-center py-8">Loading...</div>
              ) : filteredProperties.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No homes found matching your filters.</p>
                  <Button 
                    variant="link" 
                    onClick={resetFilters}
                  >
                    Clear all filters
                  </Button>
                </div>
              ) : (
                filteredProperties.map((property) => (
                  <Link key={property.id} href={`/housing/${property.id}`} className="block">
                    <Card
                      className="group overflow-hidden border-border/50 hover:border-primary/50 transition-all hover:shadow-md"
                      onMouseEnter={() => setHoveredListingId(property.id)}
                      onMouseLeave={() => setHoveredListingId(null)}
                    >
                      <div className="flex gap-3 p-3">
                        <div className="relative h-28 w-32 shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image
                            src={getPropertyPrimaryImage(property.photos)}
                            alt={property.title}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                          />
                        </div>
                        <div className="flex flex-col justify-center flex-1 min-w-0 py-1">
                          <h3 className="font-semibold truncate text-sm mb-1">{property.title}</h3>
                          <p className="text-xs text-muted-foreground truncate mb-2">
                            {property.address?.street}, {property.address?.city}
                          </p>
                          <div className="flex items-center justify-between mt-auto">
                            <p className="text-sm font-bold text-primary">
                              {formatCurrency(
                                property.rent?.amount ?? 0,
                                property.rent?.currency
                              )}
                              <span className="text-[10px] font-normal text-muted-foreground ml-1">
                                /{formatRentPeriod(property.rent?.period)}
                              </span>
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span>{property.totalRooms} Bed</span>
                              <span>{property.totalBathrooms} Bath</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Map Panel */}
          <div className={`
            flex-1 bg-muted/20 relative h-full w-full
            ${mobileViewMode === 'list' ? 'hidden lg:block' : 'block'}
          `}>
            {/* Key change forces re-render on mobile view toggle to fix gray tiles */}
            <div className="absolute inset-0 z-0">
              <MapView
                key={mobileViewMode} // Re-mounts the map when view mode changes
                listings={filteredProperties.map((p) => ({
                  id: p.id,
                  title: p.title || "Listing",
                  price: p.rent?.amount ?? 0,
                  currency: p.rent?.currency,
                  rentPeriod: p.rent?.period,
                  coordinates: [
                    p.geoLocation.coordinates[1],
                    p.geoLocation.coordinates[0],
                  ],
                }))}
                hoveredListingId={hoveredListingId}
              />
            </div>
            
            {/* Mobile Map Overlay Header */}
            <div className="lg:hidden absolute top-4 left-4 z-10">
               <Button 
                 variant="secondary" 
                 size="sm" 
                 className="shadow-md rounded-full bg-background/90 backdrop-blur-sm"
                 onClick={() => setMobileViewMode('list')}
               >
                 <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
               </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Floating Controls */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 z-50 w-full justify-center px-4">
        <div className="flex gap-3 shadow-lg rounded-full bg-background/95 backdrop-blur-sm p-1.5 border border-border">
          <Button 
            onClick={() => setMobileViewMode('list')}
            variant={mobileViewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            className="rounded-full px-5"
          >
            <ListIcon className="mr-2 h-4 w-4" /> List
          </Button>
          <Button 
            onClick={() => setMobileViewMode('map')}
            variant={mobileViewMode === 'map' ? 'default' : 'ghost'}
            size="sm"
            className="rounded-full px-5"
          >
            <MapIcon className="mr-2 h-4 w-4" /> Map
          </Button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button 
              variant="default" 
              className="rounded-full shadow-lg h-11 w-11 p-0 flex items-center justify-center"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85vh] rounded-t-xl flex flex-col p-0">
            <div className="p-6 border-b">
               <SheetHeader>
                  <SheetTitle className="text-left text-xl font-bold">Filters</SheetTitle>
               </SheetHeader>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 pb-32">
              <FilterControls isMobile={true} />
            </div>
            
            <SheetFooter className="absolute bottom-0 left-0 w-full bg-background p-4 border-t">
              <div className="flex gap-3 w-full">
                 <Button 
                   variant="outline" 
                   className="flex-1 h-12"
                   onClick={resetFilters}
                 >
                   Reset
                 </Button>
                 <SheetClose asChild>
                   <Button className="flex-1 h-12 text-base">
                     Show {filteredProperties.length} Results
                   </Button>
                 </SheetClose>
              </div>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

export default function SearchAndFilterPage() {
  return (
    <Suspense fallback={<Loading message="Loading search..." />}>
      <SearchAndFilterContent />
    </Suspense>
  );
}