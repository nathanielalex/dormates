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
  Menu,
} from "lucide-react";
import Link from "next/link";
import MapView from "@/components/MapView";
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

export default function HousingDetailPage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-primary">
            Dormate
          </Link>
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
      <main className="container mx-auto px-4 py-8">
        {/* Title and Actions */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            {housingDetail.title}
          </h1>
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Star className="w-4 h-4 text-secondary fill-secondary mr-1" />
              <span>
                {housingDetail.rating} ({housingDetail.reviews} reviews)
              </span>
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{housingDetail.address}</span>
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
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-2 h-[450px]">
          <div className="col-span-2 row-span-2 relative rounded-lg overflow-hidden">
            <img src={housingDetail.images[0]} alt="Main listing image" />
          </div>
          {housingDetail.images.slice(1, 4).map((img, index) => (
            <div key={index} className="relative rounded-lg overflow-hidden">
              <img src={img} alt={`Listing image ${index + 2}`} />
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
                  Entire loft hosted by {housingDetail.host.name}
                </h2>
                <div className="flex items-center space-x-4 text-muted-foreground mt-2">
                  <span className="flex items-center gap-2">
                    <BedDouble className="w-5 h-5" /> {housingDetail.bedrooms}{" "}
                    beds
                  </span>
                  <span className="flex items-center gap-2">
                    <Bath className="w-5 h-5" /> {housingDetail.bathrooms} baths
                  </span>
                  <span className="flex items-center gap-2">
                    <Ruler className="w-5 h-5" /> {housingDetail.area} sqft
                  </span>
                </div>
              </div>
              <Avatar className="h-16 w-16">
                <AvatarImage
                  src={housingDetail.host.avatarUrl}
                  alt={housingDetail.host.name}
                />
                <AvatarFallback>
                  {housingDetail.host.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>

            <Separator className="my-6" />

            {/* Description */}
            <div>
              <h3 className="text-xl font-semibold mb-2">About this place</h3>
              <p className="text-muted-foreground leading-relaxed">
                {housingDetail.description}
              </p>
            </div>

            <Separator className="my-6" />

            {/* Amenities */}
            <div>
              <h3 className="text-xl font-semibold mb-4">
                What this place offers
              </h3>
              <div className="flex flex-wrap gap-2">
                {housingDetail.amenities.map((amenity) => (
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
                <MapView
                  listings={[housingDetail as any]}
                  hoveredListingId={null}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Sticky CTA Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-2xl">
                  ${housingDetail.price}{" "}
                  <span className="text-base font-normal text-muted-foreground">
                    / month
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link href="/listing/create" className="block">
                  <Button
                    size="lg"
                    className="w-full text-lg h-12 bg-primary hover:bg-primary/90"
                  >
                    Create Listing
                  </Button>
                </Link>
                <Link href="/listing/match" className="block">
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
