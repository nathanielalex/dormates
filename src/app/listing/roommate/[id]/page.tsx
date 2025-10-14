"use client";

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";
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
import { Loading } from "@/components/Loading";
import { ApplicationWithUser } from "@/types/application";
import {
  fetchApplicationsForGroup,
  updateApplicationStatus,
} from "@/firebase/services/application";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { createChatRoom } from "@/firebase/services/chat";
import Image from "next/image";
import ErrorPageComponent from "@/components/Error";

// --- TYPE DEFINITION & MOCK DATA ---
// interface RoommateProfile {
//   id: number;
//   name: string;
//   age: number;
//   university: string;
//   images: string[];
//   bio: string;
//   tags: string[];
// }

// const mockProfiles: RoommateProfile[] = [
//   {
//     id: 4,
//     name: "Mike",
//     age: 22,
//     university: "UCLA",
//     images: ["/man.jpg"],
//     bio: "Computer Science major. I enjoy gaming, hiking on weekends, and exploring new coffee shops.",
//     tags: ["Gamer", "Social", "Night Owl"],
//   },
//   {
//     id: 3,
//     name: "Jessica",
//     age: 21,
//     university: "UCLA",
//     images: ["/jessica.jpg"],
//     bio: "Pre-med student, so I study a lot! I like to keep my space tidy and am looking for the same.",
//     tags: ["Studious", "Clean", "Non-Smoker"],
//   },
//   {
//     id: 2,
//     name: "David",
//     age: 19,
//     university: "LMU",
//     images: ["/david.jpg"],
//     bio: "Art student who loves to paint and listen to music. Pretty laid back and easygoing.",
//     tags: ["Creative", "Music Lover", "Social"],
//   },
//   {
//     id: 1,
//     name: "Emily",
//     age: 20,
//     university: "USC",
//     images: ["/emily.jpg"],
//     bio: "Business major, love trying new restaurants and staying active. Hope to find a roommate who is also a friend!",
//     tags: ["Foodie", "Active", "Clean"],
//   },
// ];
// --- END MOCK DATA ---

export default function ButtonMatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMatch, setIsMatch] = useState(false);
  const [lastMatchedProfile, setLastMatchedProfile] =
    useState<ApplicationWithUser | null>(null);
  const router = useRouter();

  const [applications, setApplications] = useState<ApplicationWithUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const applicationData = await fetchApplicationsForGroup(id);
        setApplications(applicationData);
        console.log(applicationData);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch group:", err);
        setError("Failed to load group data.");
        setApplications([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) return <Loading message="Loading applications..." />;
  if (error) return <ErrorPageComponent message={error} />;
  if (!user) return <p>please log in</p>;

  const currentProfile = applications[currentIndex];

  const handleAccept = async (applicationId: string, accept: boolean, applicantId: string) => {
    setLoading(true);
    setError(null);
    try {
      if (accept) {
        await updateApplicationStatus(applicationId, "accepted");
        await createChatRoom(user.uid, applicantId)
      } else {
        await updateApplicationStatus(applicationId, "rejected");
      }
      toast("Successfully updated");
    } catch (err) {
      setError("Failed to update application. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = (decision: "like" | "pass") => {
    if (currentIndex >= applications.length) return; // Already at the end

    const profile = applications[currentIndex];

    // Simulate a match on 1/3 of "like" clicks for demo purposes
    if (decision === "like") {
      handleAccept(profile.id, true, profile.applicantId);
      setLastMatchedProfile(profile);
      setIsMatch(true);
    } else {
        handleAccept(profile.id, false, profile.applicantId)
    }

    // Move to the next profile
    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  return (
    <div className="bg-muted/5 text-foreground flex flex-col h-screen overflow-hidden">
      <Navigation />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center overflow-y-auto px-6 py-4 pb-8">
        <div className="w-full max-w-sm">
          <Button
            variant="ghost"
            size="sm"
            className="mb-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          {currentProfile ? (
            <>
              {/* Profile Card */}
              <Card className="w-full h-[480px] overflow-hidden shadow-lg flex flex-col">
                <div className="relative h-3/5">
                  <Image
                    src={
                      currentProfile.user.profilePictureUrl ||
                      "/house-1.jpg"
                    }
                    alt={currentProfile.user.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <CardContent className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-xl font-bold">
                      {currentProfile.user.name}
                      {/* TODO: add age */}
                    </h2>
                    <p className="text-muted-foreground text-xs">
                      {currentProfile.user.role === "student" &&
                        currentProfile.user.university}
                    </p>
                    <p className="mt-2 text-foreground/80 text-sm">
                      {currentProfile.user.role === "student" &&
                        currentProfile.user.bio}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <Badge variant="secondary">
                      {currentProfile.user.role === "student" &&
                        currentProfile.user.lifestylePreferences.pets}
                    </Badge>
                    <Badge variant="secondary">
                      {currentProfile.user.role === "student" &&
                        currentProfile.user.lifestylePreferences.quietHours}
                    </Badge>
                    <Badge variant="secondary">
                      {currentProfile.user.role === "student" &&
                        currentProfile.user.lifestylePreferences.smoking}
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
              You and {lastMatchedProfile?.user.name} have liked each other.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center space-x-4 my-6">
            <Avatar className="h-24 w-24 border-4 border-white">
              <AvatarImage
                src={user.profilePictureUrl}
                className="object-cover"
              />
              <AvatarFallback>ME</AvatarFallback>
            </Avatar>
            <Avatar className="h-24 w-24 border-4 border-white">
              <AvatarImage
                src={lastMatchedProfile?.user.profilePictureUrl}
                className="object-cover"
              />
              <AvatarFallback>
                {lastMatchedProfile?.user.name.slice(0, 2)}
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
