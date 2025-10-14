"use client";

import { NextPage } from "next";
import React, { useState, useEffect } from "react";
import Link from "next/link";

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import {
  Card,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  LayoutGrid,
  List,
  BedDouble,
  Bath,
  Heart,
  ArrowLeft,
} from "lucide-react";
import Navigation from "@/components/ui/nav";
import { useAuth } from "@/context/AuthContext";
import { Property } from "@/types/property";
import { fetchPropertiesByApplicantId } from "@/firebase/services/application";
import { toast } from "sonner";
import { Loading } from "@/components/Loading";
import ErrorPageComponent from "@/components/Error";
import Image from "next/image";

// --- TYPE DEFINITION & MOCK DATA ---
// interface SavedListing {
//   id: number;
//   title: string;
//   address: string;
//   price: number;
//   bedrooms: number;
//   bathrooms: number;
//   imageUrl: string;
//   savedAt: Date;
// }

// const mockSavedListings: SavedListing[] = [
//   {
//     id: 1,
//     title: "Modern Downtown Loft",
//     address: "123 University Ave, Los Angeles",
//     price: 1200,
//     bedrooms: 2,
//     bathrooms: 2,
//     imageUrl: "/placeholder-1.jpg",
//     savedAt: new Date("2025-09-28"),
//   },
//   {
//     id: 3,
//     title: "Spacious 3-Bedroom Flat",
//     address: "789 Student Way, Los Angeles",
//     price: 950,
//     bedrooms: 3,
//     bathrooms: 2,
//     imageUrl: "/placeholder-2.jpg",
//     savedAt: new Date("2025-09-30"),
//   },
//   {
//     id: 4,
//     title: "Sunny Apartment with Balcony",
//     address: "101 Dorm Row, Los Angeles",
//     price: 1100,
//     bedrooms: 2,
//     bathrooms: 1,
//     imageUrl: "/placeholder-3.jpg",
//     savedAt: new Date("2025-09-25"),
//   },
//   {
//     id: 2,
//     title: "Cozy Campus-Side Studio",
//     address: "456 College St, Los Angeles",
//     price: 850,
//     bedrooms: 1,
//     bathrooms: 1,
//     imageUrl: "/placeholder-4.jpg",
//     savedAt: new Date("2025-10-01"),
//   },
//   {
//     id: 5,
//     title: "Arts District 2-Bedroom",
//     address: "555 Gallery Ct, Los Angeles",
//     price: 1350,
//     bedrooms: 2,
//     bathrooms: 1,
//     imageUrl: "/placeholder-5.jpg",
//     savedAt: new Date("2025-09-29"),
//   },
// ];

// const user = {
//   name: "Nathaniel",
//   avatarUrl: "/placeholder-my-avatar.jpg",
// };

const SavedListingsPage: NextPage = () => {

  // const [listings, setListings] = useState(mockSavedListings);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("savedAt-desc");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadGroup() {
      if (!user) {
        console.log("you must sign in first");
        return;
      }

      try {
        setLoading(true);
        const propertyData = await fetchPropertiesByApplicantId(user?.uid);
        setProperties(propertyData);
        console.log(propertyData);
        setError(null);
      } catch (err) {
        const message = `Failed to fetch group: ${err}`;
        console.error(message);
        toast("Failed to fetch group data.");
        setError(message);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    }

    loadGroup();
  }, [user]);

  if (loading) return <Loading message="Loading property data..." />;
  if (error) return <ErrorPageComponent message={error} />;

  // const filteredAndSortedListings = useMemo(() => {
  //   return listings
  //     .filter(
  //       (listing) =>
  //         listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //         listing.address.toLowerCase().includes(searchTerm.toLowerCase())
  //     )
  //     .sort((a, b) => {
  //       switch (sortOption) {
  //         case "price-asc":
  //           return a.price - b.price;
  //         case "price-desc":
  //           return b.price - a.price;
  //         case "savedAt-desc":
  //           return b.savedAt.getTime() - a.savedAt.getTime();
  //         default:
  //           return 0;
  //       }
  //     });
  // }, [listings, searchTerm, sortOption]);

  // const removeListing = (id: number) => {
  //   setListings((prev) => prev.filter((listing) => listing.id !== id));
  // };

  const ListingCard = ({ listing }: { listing: Property }) => (
    <Card
      className={`overflow-hidden transition-all hover:shadow-lg ${
        layout === "list" ? "flex" : "flex flex-col h-full"
      }`}
    >
      {layout === "grid" ? (
        <>
          <div className="relative h-48 overflow-hidden">
            <Image
              src={listing.photos[0]}
              alt={listing.title}
              fill
              className="object-cover"
            />
          </div>
          <div className="flex flex-col flex-1 p-4">
            <div className="space-y-1 mb-3">
              <h3 className="font-semibold text-lg leading-tight line-clamp-1">
                {listing.title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {listing.address.street}
              </p>
            </div>
            <div className="">
              <p className="text-2xl font-bold text-primary">
                {listing.rent.currency}
                {listing.rent.amount}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  / {listing.rent.period}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" />
                <span>{listing.totalRooms} beds</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" />
                <span>{listing.totalBathrooms} baths</span>
              </span>
            </div>
            <div className="flex gap-2 mt-auto pt-2 border-t">
              <Link href={`/housing/${listing.id}`} className="flex-1">
                <Button className="w-full" size="sm">
                  View Details
                </Button>
              </Link>
              {/* <Button
                variant="outline"
                size="sm"
                className="px-3"
                onClick={() => removeListing(listing.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button> */}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* List Layout */}
          <div className="relative w-1/3 flex-shrink-0">
            <Image
              src={listing.photos[0]}
              alt={listing.title}
              fill
              className="object-cover"
            />
          </div>
          <div className="flex flex-col flex-1 p-4">
            <div className="space-y-1 mb-3">
              <h3 className="font-semibold text-lg leading-tight">
                {listing.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {listing.address.street}
              </p>
            </div>
            <div className="mb-3">
              <p className="text-2xl font-bold text-primary">
                {listing.rent.currency}
                {listing.rent.amount}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  / {listing.rent.period}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" />
                <span>{listing.totalRooms} beds</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" />
                <span>{listing.totalBathrooms} baths</span>
              </span>
            </div>
            <div className="flex gap-2 mt-auto">
              <Link href={`/housing/${listing.id}`} className="flex-1">
                <Button className="w-full" size="sm">
                  View Details
                </Button>
              </Link>
              {/* <Button
                variant="outline"
                size="sm"
                className="px-3"
                onClick={() => removeListing(listing.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button> */}
            </div>
          </div>
        </>
      )}
    </Card>
  );

  return (
    <div className="bg-muted/5 min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <Link href="/user/dashboard">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="space-y-2 mb-6">
          <h1 className="text-3xl font-bold">My Applications</h1>
          <p className="text-muted-foreground">
            See all the places you&apos;ve applied for.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6 p-4 bg-card rounded-lg border">
          <div className="relative w-full md:w-auto md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by title or address..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <Select value={sortOption} onValueChange={setSortOption}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="savedAt-desc">Recently</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
            <div>
              <Button
                variant={layout === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setLayout("grid")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={layout === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setLayout("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Listings Display */}
        {properties.length > 0 ? (
          <div
            className={`${
              layout === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }`}
          >
            {properties.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          // Empty State
          <div className="text-center py-20 bg-card rounded-lg border">
            <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">
              No Saved Listings Yet
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              You haven&apos;t saved any listings. Start searching to find your
              perfect place!
            </p>
            <Button className="mt-6">
              <Search className="mr-2 h-4 w-4" /> Start Searching
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default SavedListingsPage;
