"use client"

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Menu, Search, Send, ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, MessageSquare, ThumbsUp } from "lucide-react";
import { useState } from "react";

// --- TYPE DEFINITION & MOCK DATA ---
interface RoommateProfile {
  id: number;
  name: string;
  age: number;
  university: string;
  images: string[];
  bio: string;
  tags: string[];
}

const mockProfiles: RoommateProfile[] = [
  {
    id: 4,
    name: "Mike",
    age: 22,
    university: "UCLA",
    images: ["/man.jpg"],
    bio: "Computer Science major. I enjoy gaming, hiking on weekends, and exploring new coffee shops.",
    tags: ["Gamer", "Social", "Night Owl"],
  },
  {
    id: 3,
    name: "Jessica",
    age: 21,
    university: "UCLA",
    images: ["/placeholder-avatar-3.jpg"],
    bio: "Pre-med student, so I study a lot! I like to keep my space tidy and am looking for the same.",
    tags: ["Studious", "Clean", "Non-Smoker"],
  },
  {
    id: 2,
    name: "David",
    age: 19,
    university: "LMU",
    images: ["/placeholder-avatar-4.jpg"],
    bio: "Art student who loves to paint and listen to music. Pretty laid back and easygoing.",
    tags: ["Creative", "Music Lover", "Social"],
  },
  {
    id: 1,
    name: "Emily",
    age: 20,
    university: "USC",
    images: ["/placeholder-avatar-5.jpg"],
    bio: "Business major, love trying new restaurants and staying active. Hope to find a roommate who is also a friend!",
    tags: ["Foodie", "Active", "Clean"],
  },
];
// --- END MOCK DATA ---

export default function ButtonMatchPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMatch, setIsMatch] = useState(false);
  const [lastMatchedProfile, setLastMatchedProfile] =
    useState<RoommateProfile | null>(null);

  const currentProfile = mockProfiles[currentIndex];

  const handleDecision = (decision: "like" | "pass") => {
    if (currentIndex >= mockProfiles.length) return; // Already at the end

    const profile = mockProfiles[currentIndex];

    // Simulate a match on 1/3 of "like" clicks for demo purposes
    if (decision === "like" && Math.random() < 0.33) {
      setLastMatchedProfile(profile);
      setIsMatch(true);
    }

    // Move to the next profile
    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  return (
    <div className="bg-muted/40 text-foreground flex flex-col h-screen overflow-hidden">
      {/* Header */}
      {/* <header className="bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link to="/" className="text-2xl font-bold text-primary">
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
      </header> */}

        <div className="fixed top-4 left-0 w-full flex justify-left px-6">
            <Link href="/housing/id">
              <Button variant="ghost">&lt;- Back</Button>
            </Link>
          </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm">
          {currentProfile ? (
            <>
              {/* Profile Card */}
              <Card className="w-full h-[550px] overflow-hidden shadow-lg flex flex-col">
                <div className="relative h-3/5">
                  <img
                    src={currentProfile.images[0]}
                    alt={currentProfile.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <CardContent className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">
                      {currentProfile.name}, {currentProfile.age}
                    </h2>
                    <p className="text-muted-foreground text-sm">
                      {currentProfile.university}
                    </p>
                    <p className="mt-2 text-foreground/80 text-base">
                      {currentProfile.bio}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {currentProfile.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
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
              </div>
            </>
          ) : (
            // Empty State
            <div className="text-center text-muted-foreground">
              <h2 className="text-2xl font-semibold">
                That&apos;s everyone for now!
              </h2>
              <p>
                You&apos;ve seen all the potential roommates in your area. Check
                back soon for new profiles.
              </p>
              <Button className="mt-4" onClick={() => setCurrentIndex(0)}>
                Start Over
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Match Dialog */}
      <Dialog open={isMatch} onOpenChange={setIsMatch}>
        <DialogContent className="sm:max-w-md text-center p-8">
          <DialogHeader className="text-center">
            <DialogTitle className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              It&apos;s a Match!
            </DialogTitle>
            <DialogDescription className="mt-2 text-muted-foreground">
              You and {lastMatchedProfile?.name} have liked each other.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center space-x-4 my-6">
            <Avatar className="h-24 w-24 border-4 border-white">
              <AvatarImage src="/placeholder-my-avatar.jpg" />
              <AvatarFallback>ME</AvatarFallback>
            </Avatar>
            <Avatar className="h-24 w-24 border-4 border-white">
              <AvatarImage src={lastMatchedProfile?.images[0]} />
              <AvatarFallback>
                {lastMatchedProfile?.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col space-y-2">
            <Button
              size="lg"
              className="w-full"
              onClick={() => setIsMatch(false)}
            >
              <MessageSquare className="mr-2 h-5 w-5" /> Send a Message
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setIsMatch(false)}>
              Continue Matching
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
