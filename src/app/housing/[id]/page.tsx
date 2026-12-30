"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  Star,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";
import { use, useEffect, useState } from "react";
import { Rating } from "@/types/property";
import { getPropertyWithOwner, PropertyWithOwner } from "@/firebase/services/property";
import dynamic from "next/dynamic";

const SingleMapView = dynamic(() => import("@/components/SingleMapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-muted/20 text-sm text-muted-foreground">
      Loading map...
    </div>
  ),
});
import Image from "next/image";
import { getPropertyPrimaryImage, getPropertySecondaryImages } from "@/lib/images";
import { formatCurrency, formatRentPeriod } from "@/lib/currency";
import { useAuth } from "@/context/AuthContext";
import { Loading } from "@/components/Loading";

function calculateAverageRating(ratings?: Rating[]): number {
  if (!ratings || ratings.length === 0) {
    return 0;
  }

  const totalScore = ratings.reduce((sum, rating) => sum + rating.score, 0);
  return totalScore / ratings.length;
}

export default function HousingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  
  const { user, loading: authLoading } = useAuth();

  const [property, setProperty] = useState<PropertyWithOwner | null>(null);
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    const fetchProperty = async () => {
      if (authLoading || !user) return;

      try {
        setDataLoading(true);
        setError(null);
        const result = await getPropertyWithOwner(id);
        setProperty(result);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setDataLoading(false);
      }
    };

    fetchProperty();
  }, [id, authLoading, user]);

  if (authLoading || (user && dataLoading)) return <Loading message="Loading property..." />;
  
  if (!user) return null;

  if (error) return (
    <div className="bg-background text-foreground min-h-screen flex flex-col">
       <Navigation />
       <div className="flex-1 flex items-center justify-center p-8 text-destructive">
          Error: {error}
       </div>
    </div>
  );

  if (!property) return (
    <div className="bg-background text-foreground min-h-screen flex flex-col">
      <Navigation />
      <div className="flex-1 flex items-center justify-center p-8">
        No property found.
      </div>
    </div>
  );

  return (
    <div className="bg-background text-foreground min-h-screen">
      <Navigation />

      {/* Main Content */}
      {/* Added bottom padding (pb-24) so mobile sticky footer doesn't cover content */}
      <main className="container mx-auto px-4 py-6 md:py-8 pb-24 lg:pb-12">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 -ml-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Title and Actions */}
        <div>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
            {property.title}
          </h1>
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Star className="w-4 h-4 text-primary fill-secondary mr-1" />
              <span>
                {property.ratings
                  ? calculateAverageRating(property.ratings)
                  : 0}{" "}
                ({property.ratings ? property.ratings.length : 0} reviews)
              </span>
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{property.address.street}</span>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        {(() => {
          const primaryPhoto = getPropertyPrimaryImage(property.photos);
          const secondaryPhotos = getPropertySecondaryImages(property.photos, 3);
          return (
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
              <div className="col-span-2 row-span-2 relative rounded-xl overflow-hidden h-[260px] md:h-[400px] bg-muted">
                <Image
                  src={primaryPhoto}
                  alt="Main listing image"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-500"
                  priority
                />
              </div>
              {secondaryPhotos.map((img, index) => (
                <div
                  key={index}
                  className="relative rounded-xl overflow-hidden h-[125px] md:h-[196px] bg-muted hidden sm:block last:block"
                >
                  <Image
                    src={img}
                    alt={`Listing image ${index + 2}`}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          );
        })()}

        {/* Page Layout: Main Content + Sticky CTA */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details */}
          <div className="lg:col-span-2">
            {/* Host & Specs */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-semibold">
                  From {property.ownerData?.companyName}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-muted-foreground mt-2 text-sm md:text-base">
                  <span className="flex items-center gap-2">
                    <BedDouble className="w-5 h-5" /> {property.totalRooms} beds
                  </span>
                  <span className="flex items-center gap-2">
                    <Bath className="w-5 h-5" /> {property.totalBathrooms} baths
                  </span>
                  <span className="flex items-center gap-2">
                    <Ruler className="w-5 h-5" /> {property.size} sqm
                  </span>
                </div>
              </div>
              <Avatar className="h-14 w-14 md:h-16 md:w-16 border-2 border-border">
                <AvatarImage
                  src={property.ownerData?.profilePictureUrl}
                  alt={property.ownerData?.companyName}
                  className="object-cover"
                />
                <AvatarFallback>
                  {property.ownerData?.companyName?.charAt(0) || "O"}
                </AvatarFallback>
              </Avatar>
            </div>

            <Separator className="my-6" />

            {/* Description */}
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-2">About this place</h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                {property.description}
              </p>
            </div>

            <Separator className="my-6" />

            {/* Amenities */}
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-4">
                What this place offers
              </h3>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity) => (
                  <Badge key={amenity} variant="secondary" className="text-sm py-1 px-3">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator className="my-6" />

            {/* Location Map */}
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-4">Location</h3>
              {/* Adjusted height for mobile */}
              <div className="h-[250px] md:h-[400px] my-10 rounded-lg overflow-hidden border">
                <SingleMapView 
                  // Fix: Swap [long, lat] to [lat, long] for Leaflet
                  coordinates={[
                    property.geoLocation.coordinates[1], 
                    property.geoLocation.coordinates[0]
                  ]} 
                />
              </div>
            </div>
          </div>

          {/* Right Column: Sticky CTA Card (Desktop) */}
          <div className="hidden lg:block lg:col-span-1">
            <Card className="sticky top-24 shadow-md border-primary/10">
              <CardHeader>
                <CardTitle className="text-2xl">
                  {formatCurrency(property.rent.amount, property.rent.currency)}{" "}
                  <span className="text-base font-normal text-muted-foreground">
                    / {formatRentPeriod(property.rent.period)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link href={`/listing/create/${id}`} className="block">
                  <Button
                    size="lg"
                    className="w-full text-lg h-12 bg-primary hover:bg-primary/90 shadow-sm"
                  >
                    Create Group Listing
                  </Button>
                </Link>
                <Link href={`/listing/match/${property.id}`} className="block">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full text-lg h-12 border-primary/20 hover:bg-primary/5"
                  >
                    Find Existing Groups
                  </Button>
                </Link>
                <p className="text-xs text-center text-muted-foreground">
                  Your profile will be shared with the host once you express
                  interest.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Mobile Sticky CTA Footer */}
      {/* Fix: Increased z-index to z-[1001] to sit above Leaflet map controls */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-background/95 backdrop-blur-sm border-t p-4 z-[1001] shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="flex justify-between items-center gap-4">
          <div className="flex-1">
             <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Price</p>
             <p className="font-bold text-xl text-primary">
              {formatCurrency(property.rent.amount, property.rent.currency)}
              <span className="font-normal text-xs text-muted-foreground">
                /{formatRentPeriod(property.rent.period)}
              </span>
            </p>
          </div>
          <Link href={`/listing/match/${property.id}`}>
             <Button size="lg" className="rounded-full shadow-lg px-6">
               Find Groups
             </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}