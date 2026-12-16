"use client";

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { use, useEffect, useState, useRef } from "react";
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
import { Loading } from "@/components/Loading";
import { ApplicationWithUser } from "@/types/application";
import {
  fetchApplicationsForGroup,
  updateApplicationStatus,
} from "@/firebase/services/application";
import { toast } from "sonner";
import { useAuthGuard } from "@/components/AuthGuard";
import { createChatRoom } from "@/firebase/services/chat";
// Import both 'accept' and 'fetchGroupMembers'
import { acceptApplicantIntoGroup, fetchGroupMembers } from "@/firebase/services/group";
import Image from "next/image";
import { DEFAULT_HOUSE_FALLBACK_IMAGE, getFallbackImageSrc } from "@/lib/images";
import ErrorPageComponent from "@/components/Error";
import Link from "next/link";

export default function ButtonMatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params); // 'id' here is the groupId
  const { user, isAuthorized } = useAuthGuard({ allowedRoles: ["student"] });
  const router = useRouter();

  const [applications, setApplications] = useState<ApplicationWithUser[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMatch, setIsMatch] = useState(false);
  const [lastMatchedProfile, setLastMatchedProfile] =
    useState<ApplicationWithUser | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // --- State and Refs for Swipe Animation ---
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);
  const swipeThreshold = 120;

  // --- Pointer Event Handlers for Swiping ---
  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    startXRef.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || startXRef.current === null) return;
    const clientX = e.clientX;
    setDragX(clientX - startXRef.current);
  };

  const handlePointerUp = async () => {
    if (!isDragging) return;
    const x = dragX;
    
    setIsDragging(false);
    setDragX(0);

    if (x > swipeThreshold) {
      await handleDecision("like");
    } else if (x < -swipeThreshold) {
      await handleDecision("pass");
    }
  };


  useEffect(() => {
    if (!isAuthorized || !user) return;

    async function fetchData() {
      try {
        setLoading(true);

        // Fetch applications and current members at the same time
        const [applicationData, existingMembers] = await Promise.all([
          fetchApplicationsForGroup(id),
          fetchGroupMembers(id)
        ]);
        
        // Create a Set of existing member IDs for quick lookup
        const existingMemberIds = new Set(existingMembers.map(member => member.userId));

        // Filter out applications from users who are already members
        const filteredApplications = applicationData.filter(
          app => !existingMemberIds.has(app.applicantId)
        );

        setApplications(filteredApplications);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch group data:", err);
        setError("Failed to load group data.");
        setApplications([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id, isAuthorized, user]);

  if (!isAuthorized || !user) return <Loading message="Checking access..." />;
  if (loading) return <Loading message="Loading applications..." />;
  if (error) return <ErrorPageComponent message={error} />;

  const currentProfile = applications[currentIndex];

  const handleAccept = async (
    applicationId: string,
    accept: boolean,
    applicantId: string,
    groupId: string
  ) => {
    if (!user) {
      toast.error("You must be logged in to perform this action.");
      return;
    }
  
    setLoading(true);
    setError(null);
    try {
      if (accept) {
        await updateApplicationStatus(applicationId, "accepted");
        await acceptApplicantIntoGroup(groupId, applicantId);
        await createChatRoom(user.uid, applicantId);
        toast.success("It's a match! Applicant added to the group.");
      } else {
        await updateApplicationStatus(applicationId, "rejected");
        toast.info("Application has been rejected.");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(`Failed to process application: ${errorMessage}`);
      toast.error(`Error: ${errorMessage}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (decision: "like" | "pass") => {
    if (currentIndex >= applications.length) return;

    const profile = applications[currentIndex];

    if (decision === "like") {
      await handleAccept(profile.id, true, profile.applicantId, id);
      setLastMatchedProfile(profile);
      setIsMatch(true);
    } else {
      await handleAccept(profile.id, false, profile.applicantId, id);
    }

    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  return (
    <div className="bg-muted/5 text-foreground flex flex-col h-screen overflow-hidden">
      <Navigation />

      <main className="flex-1 flex flex-col items-center justify-center overflow-y-auto px-6 py-4 pb-8">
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
              <div
                className="relative select-none"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={() => {
                  if (isDragging) handlePointerUp();
                }}
                style={{
                  transform: `translateX(${dragX}px) rotate(${dragX / 25}deg)`,
                  transition: isDragging ? "none" : "transform 200ms ease",
                }}
              >
                <Card className="w-full h-[480px] overflow-hidden shadow-lg flex flex-col">
                  <div className="relative h-56 md:h-64 rounded-lg">
                    <Image
                      src={getFallbackImageSrc(
                        currentProfile.user.profilePictureUrl,
                        DEFAULT_HOUSE_FALLBACK_IMAGE
                      )}
                      alt={currentProfile.user.name}
                      fill
                      className="object-cover px-4"
                    />
                  </div>

                  <CardContent className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-xl font-bold">
                        {currentProfile.user.name}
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

                <div className="pointer-events-none absolute inset-0 flex items-center justify-between p-6">
                  <span
                    className="text-2xl font-bold text-red-500 border-4 border-red-500 rounded-xl p-2 rotate-[-20deg]"
                    aria-hidden
                    style={{ opacity: Math.max(0, Math.min(1, -dragX / 50) - 0.2) }}
                  >
                    PASS
                  </span>
                  <span
                    className="text-2xl font-bold text-green-500 border-4 border-green-500 rounded-xl p-2 rotate-[20deg]"
                    aria-hidden
                    style={{ opacity: Math.max(0, Math.min(1, dragX / 50) - 0.2) }}
                  >
                    LIKE
                  </span>
                </div>
              </div>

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
            <div className="text-center text-muted-foreground">
              <h2 className="text-2xl font-semibold">
                No new applicants!
              </h2>
              <p>
                You&apos;ve seen all the interested users for now. Check back
                soon for new applicants.
              </p>
              <Link href="/user/dashboard">
                <Button className="mt-4">
                  Dashboard
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>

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
                src={user.profilePictureUrl || undefined}
                className="object-cover"
              />
              <AvatarFallback>ME</AvatarFallback>
            </Avatar>
            <Avatar className="h-24 w-24 border-4 border-white">
              <AvatarImage
                src={lastMatchedProfile?.user.profilePictureUrl || undefined}
                className="object-cover"
              />
              <AvatarFallback>
                {lastMatchedProfile?.user.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col space-y-2">
            <Link href="/chat">
              <Button
                size="lg"
                className="w-full"
                // onClick={() => setIsMatch(false)} // TODO: Navigate to chat
              >
                <MessageSquare className="mr-2 h-5 w-5" /> Send a Message
              </Button>
            </Link>
            <Button size="lg" variant="ghost" onClick={() => setIsMatch(false)}>
              Continue Matching
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}