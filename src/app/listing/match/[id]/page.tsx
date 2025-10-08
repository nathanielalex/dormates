"use client";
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
import { X, BedDouble, Bath, MapPin, Home, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { GroupMemberWithUser, GroupWithMembersAndProperty } from "@/types/group";
import { fetchGroupAndMembersByPropertyId } from "@/firebase/services/group";
import { useAuth } from "@/context/AuthContext";
import { DocumentReference } from "firebase/firestore";
import { createApplication } from "@/firebase/services/application";
import { ApplicationData } from "@/types/application";
import { Loading } from "@/components/Loading";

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

export default function ListingMatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [lastSavedListing, setLastSavedListing] =
    useState<GroupWithMembersAndProperty | null>(null);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] =
    useState<GroupMemberWithUser | null>(null);

  const [groups, setGroups] = useState<GroupWithMembersAndProperty[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [docRef, setDocRef] = useState<DocumentReference | null>(null);

  useEffect(() => {
    async function loadGroup() {
      try {
        setLoading(true);
        const groupData = await fetchGroupAndMembersByPropertyId(id);
        setGroups(groupData);
        console.log(groupData);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch group:", err);
        setError("Failed to load group data.");
        setGroups([]);
      } finally {
        setLoading(false);
      }
    }

    loadGroup();
  }, [id]);

  if (loading) return <Loading message="Loading groups..."/>;

  const currentListing = groups[currentIndex];

  const handleApply = async() => {
    setLoading(true);
    setError(null);
    setDocRef(null);
    try {
      if(!user) {
        return
      }
      const applicationData: Omit<
        ApplicationData,
        "status" | "submittedAt" | "reviewedAt" | "rejectionReason"
      > = {
        groupId: currentListing.id,
        applicantId: user.uid,
        propertyId: currentListing.propertyId,
        ownerId: currentListing.creatorId
      };
      const newDocRef = await createApplication(applicationData);
      setDocRef(newDocRef);
    } catch (err) {
      setError("Failed to create application. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDecision = async(decision: "like" | "pass") => {
    if (currentIndex >= groups.length) return;
    const listing = groups[currentIndex]; //TODO: change this
    if (decision === "like") {
      await handleApply();
      setLastSavedListing(listing);
      setIsSaved(true);
    }
    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  const viewProfile = (profile: GroupMemberWithUser) => {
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
                      src={currentListing.property.photos[0]}
                      alt={currentListing.property.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-3 flex-1 flex flex-col justify-between bg-card">
                    <div>
                      <h2 className="text-xl font-bold">
                        {currentListing.property.title}
                      </h2>
                      <p className="text-muted-foreground text-xs flex items-center mt-1">
                        <MapPin className="h-3 w-3 mr-1" />{" "}
                        {currentListing.property.address.street}
                      </p>
                      <p className="text-xl font-semibold text-primary mt-2">
                        {currentListing.property.rent.currency}
                        {currentListing.property.rent.amount}{" "}
                        <span className="text-sm font-normal text-muted-foreground">
                          / {currentListing.property.rent.period}
                        </span>
                      </p>
                      <div className="flex items-center space-x-3 text-xs mt-1 text-foreground/80">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3 w-3" />{" "}
                          {currentListing.property.totalRooms} beds
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3 w-3" />{" "}
                          {currentListing.property.totalBathrooms} baths
                        </span>
                      </div>
                    </div>

                    {currentListing.members.length > 0 && (
                      <>
                        <Separator className="my-2" />
                        <div>
                          <h3 className="text-xs font-semibold text-foreground mb-1">
                            You&apos;ll be living with
                          </h3>
                          <div className="flex items-center space-x-2">
                            <TooltipProvider>
                              {currentListing.members.map((roommate) => (
                                <Tooltip key={roommate.userId}>
                                  <TooltipTrigger asChild>
                                    <Avatar
                                      className="cursor-pointer h-10 w-10"
                                      onClick={() => viewProfile(roommate)}
                                    >
                                      <AvatarImage
                                        src={roommate.user.profilePictureUrl}
                                        alt={roommate.user.name}
                                        className="object-cover"
                                      />
                                      <AvatarFallback>
                                        {roommate.user.name.charAt(0)}
                                      </AvatarFallback>
                                    </Avatar>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{roommate.user.name}</p>
                                  </TooltipContent>
                                </Tooltip>
                              ))}
                            </TooltipProvider>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <Badge
                        variant="secondary"
                        className="text-xs px-2 py-0.5"
                      >
                        {currentListing.preferences.gender}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="text-xs px-2 py-0.5"
                      >
                        {currentListing.preferences.pets}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="text-xs px-2 py-0.5"
                      >
                        {currentListing.preferences.smoking}
                      </Badge>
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
                {lastSavedListing?.groupName}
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
                      src={selectedProfile.user.profilePictureUrl}
                      alt={selectedProfile.user.name}
                      className="object-cover"
                    />
                    <AvatarFallback>
                      {selectedProfile.user.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-2xl">
                      {selectedProfile.user.name},{/* TODO: add age */}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedProfile.user.role === "student" &&
                        selectedProfile.user.university}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="px-6 pb-6 space-y-4">
                <Separator />
                <p className="text-sm text-muted-foreground">
                  {selectedProfile.user.role === "student" &&
                    selectedProfile.user.bio}
                </p>
                <div className="flex flex-wrap gap-2">
                  {/* {selectedProfile.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))} */}
                  <Badge variant="secondary">
                    {selectedProfile.user.role === "student" &&
                      selectedProfile.user.lifestylePreferences.pets}
                  </Badge>
                  <Badge variant="secondary">
                    {selectedProfile.user.role === "student" &&
                      selectedProfile.user.lifestylePreferences.quietHours}
                  </Badge>
                  <Badge variant="secondary">
                    {selectedProfile.user.role === "student" &&
                      selectedProfile.user.lifestylePreferences.smoking}
                  </Badge>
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
