"use client"
// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Menu, Search, Send, ArrowLeft } from "lucide-react";
import { use, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import {
  X,
  BedDouble,
  Bath,
  MapPin,
  Home,
  ThumbsUp,
} from "lucide-react";
import { useState } from "react";
import { GroupWithMembers } from "@/types/group";
import { fetchGroupAndMembersByPropertyId } from "@/firebase/services/group";

// --- TYPE DEFINITIONS & MOCK DATA ---
interface RoommateProfile {
  id: number;
  name: string;
  age: number;
  university: string;
  avatarUrl: string;
  bio: string;
  tags: string[];
}

interface HousingListing {
  id: number;
  title: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  tags: string[];
  currentRoommates: RoommateProfile[];
}

const mockListings: HousingListing[] = [
  {
    id: 1,
    title: "Modern Downtown Loft",
    address: "123 University Ave",
    price: 1200,
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: "/room.jpg",
    tags: ["Near Campus", "Modern"],
    currentRoommates: [
      {
        id: 101,
        name: "Sarah",
        age: 21,
        university: "UCLA",
        avatarUrl: "https://i.pravatar.cc/150?img=25",
        bio: "Art history major who loves visiting museums and trying new cafes. I'm pretty clean and tend to be quiet during the week.",
        tags: ["Quiet", "Clean", "Art Lover"],
      },
    ],
  },
  {
    id: 2,
    title: "Cozy Campus-Side Studio",
    address: "456 College St",
    price: 850,
    bedrooms: 1,
    bathrooms: 1,
    imageUrl: "/placeholder-2.jpg",
    tags: ["Private", "Quiet Area"],
    currentRoommates: [],
  },
  {
    id: 3,
    title: "Spacious 3-Bedroom Flat",
    address: "789 Student Way",
    price: 950,
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: "/placeholder-3.jpg",
    tags: ["Social Hub", "Large Living Room"],
    currentRoommates: [
      {
        id: 102,
        name: "Alex",
        age: 22,
        university: "USC",
        avatarUrl: "https://i.pravatar.cc/150?img=32",
        bio: "Grad student in engineering. I'm usually busy with projects but I'm always down for a movie night or grabbing a bite.",
        tags: ["Studious", "Night Owl", "Foodie"],
      },
      {
        id: 103,
        name: "Maria",
        age: 20,
        university: "USC",
        avatarUrl: "https://i.pravatar.cc/150?img=31",
        bio: "Transfer student studying communications. I love being active and exploring the city. Looking for friendly and respectful roommates!",
        tags: ["Social", "Active", "Clean"],
      },
    ],
  },
];
// --- END MOCK DATA ---

export default function ListingMatchPage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [lastSavedListing, setLastSavedListing] =
    useState<HousingListing | null>(null);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] =
    useState<RoommateProfile | null>(null);

  const currentListing = mockListings[currentIndex];

  const handleDecision = (decision: "like" | "pass") => {
    if (currentIndex >= mockListings.length) return;
    const listing = mockListings[currentIndex];
    if (decision === "like") {
      setLastSavedListing(listing);
      setIsSaved(true);
    }
    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  const viewProfile = (profile: RoommateProfile) => {
    setSelectedProfile(profile);
    setIsProfileOpen(true);
  };

  return (
    <>
      <div className="bg-muted/40 text-foreground flex flex-col h-screen overflow-hidden">
        <Navigation />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col items-center justify-center p-4 px-6">
          <div className="w-full max-w-sm">
            <Button
              variant="ghost"
              size="sm"
              className="mb-4 -ml-2"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            {currentListing ? (
              <>
                {/* Listing Card */}
                <Card className="w-full h-[480px] overflow-hidden shadow-lg flex flex-col">
                  <div className="relative h-2/5">
                    <img
                      src={currentListing.imageUrl}
                      alt={currentListing.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-3 flex-1 flex flex-col justify-between bg-card">
                    <div>
                      <h2 className="text-xl font-bold">
                        {currentListing.title}
                      </h2>
                      <p className="text-muted-foreground text-xs flex items-center mt-1">
                        <MapPin className="h-3 w-3 mr-1" />{" "}
                        {currentListing.address}
                      </p>
                      <p className="text-xl font-semibold text-primary mt-2">
                        ${currentListing.price}{" "}
                        <span className="text-sm font-normal text-muted-foreground">
                          / month
                        </span>
                      </p>
                      <div className="flex items-center space-x-3 text-xs mt-1 text-foreground/80">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3 w-3" />{" "}
                          {currentListing.bedrooms} beds
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3 w-3" />{" "}
                          {currentListing.bathrooms} baths
                        </span>
                      </div>
                    </div>

                    {currentListing.currentRoommates.length > 0 && (
                      <>
                        <Separator className="my-2" />
                        <div>
                          <h3 className="text-xs font-semibold text-foreground mb-1">
                            You&apos;ll be living with
                          </h3>
                          <div className="flex items-center space-x-2">
                            <TooltipProvider>
                              {currentListing.currentRoommates.map(
                                (roommate) => (
                                  <Tooltip key={roommate.id}>
                                    <TooltipTrigger asChild>
                                      <Avatar
                                        className="cursor-pointer h-10 w-10"
                                        onClick={() => viewProfile(roommate)}
                                      >
                                        <AvatarImage
                                          src={roommate.avatarUrl}
                                          alt={roommate.name}
                                          className="object-cover"
                                        />
                                        <AvatarFallback>
                                          {roommate.name.charAt(0)}
                                        </AvatarFallback>
                                      </Avatar>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>{roommate.name}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )
                              )}
                            </TooltipProvider>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {currentListing.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-xs px-2 py-0.5"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex items-center justify-center space-x-6 mt-6">
                  <Button
                    onClick={() => handleDecision("pass")}
                    variant="outline"
                    size="icon"
                    className="h-16 w-16 rounded-full shadow-md bg-white hover:bg-red-100"
                  >
                    <X className="h-8 w-8 text-red-500" />
                  </Button>
                  <Button
                    onClick={() => handleDecision("like")}
                    variant="outline"
                    size="icon"
                    className="h-16 w-16 rounded-full shadow-lg bg-white hover:bg-green-100"
                  >
                    <ThumbsUp
                      className="h-10 w-10 text-green-500"
                      fill="currentColor"
                    />
                  </Button>
                  {/* <Button
                    variant="outline"
                    size="icon"
                    className="h-16 w-16 rounded-full shadow-md bg-white hover:bg-blue-100"
                  >
                    <Star className="h-8 w-8 text-blue-500" />
                  </Button> */}
                </div>
              </>
            ) : (
              <div className="text-center text-muted-foreground">
                <h2 className="text-2xl font-semibold">No more listings!</h2>
                <p>You&apos;ve seen all available listings in this area.</p>
                <Button className="mt-4" onClick={() => setCurrentIndex(0)}>
                  Start Over
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* --- DIALOGS --- */}

      {/* "Listing Saved" Dialog */}
      <Dialog open={isSaved} onOpenChange={setIsSaved}>
        <DialogContent className="sm:max-w-md text-center p-8">
          <DialogHeader className="text-center">
            <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4">
              <Home className="h-10 w-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-bold">
              Listing Saved!
            </DialogTitle>
            <DialogDescription className="mt-2 text-muted-foreground">
              You&apos;ve expressed interest in{" "}
              <span className="font-semibold text-foreground">
                {lastSavedListing?.title}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col space-y-2 mt-4">
            <Button
              size="lg"
              className="w-full"
              onClick={() => setIsSaved(false)}
            >
              View Listing Details
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setIsSaved(false)}>
              Keep Searching
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* "Profile Detail" Dialog */}
      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="sm:max-w-md p-0">
          {selectedProfile && (
            <>
              <DialogHeader className="p-6 pb-4">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage
                      src={selectedProfile.avatarUrl}
                      alt={selectedProfile.name}
                      className="object-cover"
                    />
                    <AvatarFallback>
                      {selectedProfile.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-2xl">
                      {selectedProfile.name}, {selectedProfile.age}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedProfile.university}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="px-6 pb-6 space-y-4">
                <Separator />
                <p className="text-sm text-muted-foreground">
                  {selectedProfile.bio}
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedProfile.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              {/* <DialogFooter className="p-4 bg-muted/50">
                <Button
                  className="w-full"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <MessageSquare className="mr-2 h-4 w-4" /> Send Message
                </Button>
              </DialogFooter> */}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
