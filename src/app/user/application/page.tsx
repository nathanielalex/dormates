"use client";

import { NextPage } from "next";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";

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
  ArrowLeft,
} from "lucide-react";
import Navigation from "@/components/ui/nav";
import { useAuthGuard } from "@/components/AuthGuard";
import { Property } from "@/types/property";
import { fetchPropertiesByApplicantId } from "@/firebase/services/application";
import { toast } from "sonner";
import { Loading } from "@/components/Loading";
import ErrorPageComponent from "@/components/Error";
import Image from "next/image";
import { getPropertyPrimaryImage } from "@/lib/images";
import { formatCurrency, formatRentPeriod } from "@/lib/currency";
import {
  type ApplicationSortOption,
  filterAndSortProperties,
} from "@/lib/search";

const SavedListingsPage: NextPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState<ApplicationSortOption>("savedAt-desc");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  const { user, isAuthorized } = useAuthGuard({ allowedRoles: ["student"] });
  const [properties, setProperties] = useState<Property[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isAuthorized || !user) return;

    async function loadGroup(uid: string) {
      try {
        setLoading(true);
        const propertyData = await fetchPropertiesByApplicantId(uid);
        setProperties(propertyData);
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

    loadGroup(user.uid);
  }, [isAuthorized, user]);

  const displayedProperties = useMemo(
    () => filterAndSortProperties(properties, searchTerm, sortOption),
    [properties, searchTerm, sortOption]
  );

  if (!isAuthorized) return <Loading message="Checking access..." />;
  if (loading) return <Loading message="Loading property data..." />;
  if (error) return <ErrorPageComponent message={error} />;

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
              src={getPropertyPrimaryImage(listing.photos)}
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
                {formatCurrency(listing.rent.amount, listing.rent.currency)}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  / {formatRentPeriod(listing.rent.period)}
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
            </div>
          </div>
        </>
      ) : (
        <>
          {/* List Layout */}
          <div className="relative w-1/3 flex-shrink-0">
            <Image
              src={getPropertyPrimaryImage(listing.photos)}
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
                {formatCurrency(listing.rent.amount, listing.rent.currency)}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  / {formatRentPeriod(listing.rent.period)}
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
            </div>
          </div>
        </>
      )}
    </Card>
  );

  return (
    <div className="bg-muted/5 min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 pt-24 pb-8">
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
            <Select
              value={sortOption}
              onValueChange={(value) => setSortOption(value as ApplicationSortOption)}
            >
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="savedAt-desc">Recently</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-1">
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

        {properties.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-lg border">
            <Search className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">
              No Applications Yet
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              You haven&apos;t applied to any listings yet. Start searching to find your
              perfect place!
            </p>
            <Button asChild className="mt-6">
              <Link href="/housing/search">
                <Search className="mr-2 h-4 w-4" /> Start Searching
              </Link>
            </Button>
          </div>
        ) : displayedProperties.length > 0 ? (
          <div
            className={`${
              layout === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }`}
          >
            {displayedProperties.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-lg border">
            <Search className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">
              No matching applications
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              No applied listings match &quot;{searchTerm.trim()}&quot;.
            </p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => setSearchTerm("")}
            >
              Clear Search
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default SavedListingsPage;
