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
  Heart,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";
import { use, useEffect, useState } from "react";
import { Rating } from "@/types/property";
import { getPropertyWithOwner, PropertyWithOwner } from "@/firebase/services/property";
import SingleMapView from "@/components/SingleMapView";
import Image from "next/image";
// --- MOCK DATA FOR DETAIL PAGE ---
// In a real app, you would fetch this based on the [id] param
const housingDetail = {
  id: 1,
  title: "Modern Downtown Loft near UCLA",
  images: [
    "/placeholder-1.jpg",
    "/placeholder-2.jpg",
    "/placeholder-3.jpg",
    "/placeholder-1.jpg",
  ],
  address: "123 University Ave, Los Angeles, CA 90024",
  price: 1200,
  rating: 4.8,
  reviews: 32,
  bedrooms: 2,
  bathrooms: 2,
  area: 950, // in sqft
  coordinates: [34.0689, -118.4452] as [number, number],
  host: {
    name: "Sarah Johnson",
    avatarUrl: "https://i.pravatar.cc/150?img=4",
    joinedDate: "2023",
  },
  description:
    "A bright and spacious loft perfect for students. Located just a 10-minute walk from the south side of campus. The apartment comes fully furnished with modern amenities, high-speed internet, and a dedicated study nook. The building is secure and features a shared rooftop terrace with great views.",
  amenities: [
    "wifi",
    "In-unit Laundry",
    "Air Conditioning",
    "Dishwasher",
    "Rooftop Terrace",
    "Secure Entry",
    "Parking",
    "Gym Access",
  ],
};
// --- END MOCK DATA ---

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
  const [property, setProperty] = useState<PropertyWithOwner | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getPropertyWithOwner(id);
        setProperty(result);
        
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!property) return <div>No property found.</div>;

  return (
    <div className="bg-background text-foreground min-h-screen">
      <Navigation />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Title and Actions */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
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
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2"
            >
              <Heart className="w-4 h-4" /> Save
            </Button>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="col-span-2 row-span-2 relative rounded-xl overflow-hidden h-[400px]">
            <Image
              src={property.photos[0]}
              alt="Main listing image"
              fill
              className="object-cover"
            />
          </div>
          {property.photos.slice(1, 4).map((img, index) => (
            <div
              key={index}
              className="relative rounded-xl overflow-hidden h-[196px]"
            >
              <Image
                src={img}
                alt={`Listing image ${index + 2}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {/* Page Layout: Main Content + Sticky CTA */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details */}
          <div className="lg:col-span-2">
            {/* Host & Specs */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold">
                  From {property.ownerData?.companyName}
                </h2>
                <div className="flex items-center space-x-4 text-muted-foreground mt-2">
                  <span className="flex items-center gap-2">
                    <BedDouble className="w-5 h-5" /> {property.totalRooms} beds
                  </span>
                  <span className="flex items-center gap-2">
                    <Bath className="w-5 h-5" /> {property.totalBathrooms} baths
                  </span>
                  <span className="flex items-center gap-2">
                    <Ruler className="w-5 h-5" /> {property.size} sqft
                  </span>
                </div>
              </div>
              <Avatar className="h-16 w-16">
                <AvatarImage
                  src={property.ownerData?.profilePictureUrl}
                  alt={property.ownerData?.companyName}
                  className="object-cover"
                />
                <AvatarFallback>
                  {property.ownerData?.companyName.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>

            <Separator className="my-6" />

            {/* Description */}
            <div>
              <h3 className="text-xl font-semibold mb-2">About this place</h3>
              <p className="text-muted-foreground leading-relaxed">
                {property.description}
              </p>
            </div>

            <Separator className="my-6" />

            {/* Amenities */}
            <div>
              <h3 className="text-xl font-semibold mb-4">
                What this place offers
              </h3>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity) => (
                  <Badge key={amenity} variant="secondary">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator className="my-6" />

            {/* Location Map */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Location</h3>
              <div className="h-[400px] rounded-lg overflow-hidden">
                <SingleMapView coordinates={property.geoLocation.coordinates} />
              </div>
            </div>
          </div>

          {/* Right Column: Sticky CTA Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-2xl">
                  {property.rent.currency} {property.rent.amount.toLocaleString()}{" "}
                  <span className="text-base font-normal text-muted-foreground">
                    / {property.rent.period.replace(/ly$/, "")}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link href={`/listing/create/${id}`} className="block">
                  <Button
                    size="lg"
                    className="w-full text-lg h-12 bg-primary hover:bg-primary/90"
                  >
                    Create Listing
                  </Button>
                </Link>
                <Link href={`/listing/match/${property.id}`} className="block">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full text-lg h-12"
                  >
                    Find tenants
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
      <div className="block lg:hidden fixed bottom-0 left-0 w-full bg-background border-t p-4 z-40">
        <div className="flex justify-between items-center">
          <div>
            <p className="font-bold text-lg">
              ${housingDetail.price}{" "}
              <span className="font-normal text-sm">/ month</span>
            </p>
          </div>
          <Button size="lg" className="px-8">
            Interested
          </Button>
        </div>
      </div>
    </div>
  );
}
