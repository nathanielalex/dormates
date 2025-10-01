"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { SlidersHorizontal, Search, Menu } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import MapView from "@/components/MapView";

// Define the type for a listing
export interface DormListing {
  id: number;
  title: string;
  price: number;
  address: string;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  coordinates: [number, number];
  amenities: string[];
}

// Mock Data
const mockListings: DormListing[] = [
  {
    id: 1,
    title: "Modern Downtown Loft",
    price: 1200,
    address: "123 University Ave, Los Angeles",
    bedrooms: 2,
    bathrooms: 2,
    imageUrl: "/room.jpg",
    coordinates: [34.0522, -118.2437],
    amenities: ["wifi", "laundry"],
  },
  {
    id: 2,
    title: "Cozy Campus-Side Studio",
    price: 850,
    address: "456 College St, Los Angeles",
    bedrooms: 1,
    bathrooms: 1,
    imageUrl: "/room.jpg",
    coordinates: [34.0625, -118.255],
    amenities: ["wifi", "parking"],
  },
  {
    id: 3,
    title: "Spacious 3-Bedroom Flat",
    price: 1800,
    address: "789 Student Way, Los Angeles",
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: "/room.jpg",
    coordinates: [34.0488, -118.2518],
    amenities: ["wifi", "laundry", "gym"],
  },
  {
    id: 4,
    title: "Sunny Apartment with Balcony",
    price: 1100,
    address: "101 Dorm Row, Los Angeles",
    bedrooms: 2,
    bathrooms: 1,
    imageUrl: "/room.jpg",
    coordinates: [34.0581, -118.2389],
    amenities: ["wifi", "laundry", "parking"],
  },
];

export default function SearchAndFilterPage() {
  const [hoveredListingId, setHoveredListingId] = useState<number | null>(null);

  const Filters = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-2">Price Range</h3>
        <Slider defaultValue={[900]} max={2500} step={50} />
        <div className="flex justify-between text-sm text-muted-foreground mt-1">
          <span>$500</span>
          <span>$2500+</span>
        </div>
      </div>
      <div>
        <h3 className="font-semibold mb-2">Bedrooms</h3>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Any" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="1">1 Bedroom</SelectItem>
            <SelectItem value="2">2 Bedrooms</SelectItem>
            <SelectItem value="3">3+ Bedrooms</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <h3 className="font-semibold mb-2">Amenities</h3>
        <div className="flex flex-row gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox id="wifi" />
            <label htmlFor="wifi" className="text-sm font-medium">
              Wi-Fi Included
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="laundry" />
            <label htmlFor="laundry" className="text-sm font-medium">
              In-unit Laundry
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="parking" />
            <label htmlFor="parking" className="text-sm font-medium">
              Parking
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="gym" />
            <label htmlFor="gym" className="text-sm font-medium">
              Gym Access
            </label>
          </div>
        </div>
      </div>
      <Button className="w-full">Apply Filters</Button>
    </div>
  );

  return (
    <div className="bg-background text-foreground flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-primary">
            Dormate
          </Link>
          <div className="hidden md:flex flex-1 max-w-lg items-center relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by University or City..."
              className="pl-10"
            />
          </div>
          <nav className="hidden items-center space-x-4 md:flex">
            <Button variant="ghost">Log In</Button>
            <Button className="bg-primary hover:bg-primary/90">Sign Up</Button>
          </nav>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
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
          {/* Filters for Desktop */}
          <div className="p-4 border-b hidden lg:block">
            <Filters />
          </div>

          {/* Listings */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {mockListings.map((listing) => (
              <Link key={listing.id} href={`/housing/${listing.id}`}>
                <Card
                  className="overflow-hidden cursor-pointer transition-all hover:shadow-lg"
                  onMouseEnter={() => setHoveredListingId(listing.id)}
                  onMouseLeave={() => setHoveredListingId(null)}
                >
                  <div className="flex">
                    <div className="w-1/3">
                      <img
                        src={listing.imageUrl}
                        alt={listing.title}
                        width={150}
                        height={150}
                        className="object-cover h-full w-full"
                      />
                    </div>
                    <div className="w-2/3 p-4">
                      <h3 className="font-bold text-lg">{listing.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {listing.address}
                      </p>
                      <div className="flex items-center space-x-4 text-sm mt-2">
                        <span>{listing.bedrooms} bed</span>
                        <span>{listing.bathrooms} bath</span>
                      </div>
                      <p className="text-lg font-semibold text-primary mt-2">
                        ${listing.price}
                        <span className="text-sm font-normal text-muted-foreground">
                          /month
                        </span>
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </aside>

        {/* Map View */}
        <section className="flex-1 h-full hidden lg:block">
          <MapView
            listings={mockListings}
            hoveredListingId={hoveredListingId}
          />
        </section>
      </main>
    </div>
  );
}
