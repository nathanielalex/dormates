"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"
import { use } from "react"
import { useRouter } from "next/navigation"

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { X, BedDouble, Bath, MapPin, Home, ThumbsUp, ArrowLeft } from "lucide-react"

import Navigation from "@/components/ui/nav"
import type { GroupMemberWithUser, GroupWithMembersAndProperty } from "@/types/group"
import { fetchGroupAndMembersByPropertyId } from "@/firebase/services/group"
import { getUserById } from "@/firebase/services/users"
import { useAuth } from "@/context/AuthContext"
import { createApplication } from "@/firebase/services/application"
import type { ApplicationData } from "@/types/application"
import { Loading } from "@/components/Loading"

import { cosineSimilarity } from "@/lib/cosine_sim"
import type { StudentData } from "@/types/user"
import Image from "next/image"
import ErrorPageComponent from "@/components/Error"
import Link from "next/link"

type GroupWithSimilarity = GroupWithMembersAndProperty & {
  similarityScore?: number
}

export default function ListingMatchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { user } = useAuth()
  const router = useRouter()

  const [groups, setGroups] = useState<GroupWithSimilarity[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isSaved, setIsSaved] = useState(false)
  const [lastSavedListing, setLastSavedListing] = useState<GroupWithSimilarity | null>(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<GroupMemberWithUser | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const startXRef = useRef<number | null>(null)
  const swipeThreshold = 120

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    // FIX: Removed 'any' cast. e.clientX is sufficient for pointer events.
    startXRef.current = e.clientX
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || startXRef.current === null) return
    // FIX: Removed 'any' cast. e.clientX is sufficient.
    const clientX = e.clientX
    setDragX(clientX - startXRef.current)
  }

  const handlePointerUp = async () => {
    if (!isDragging) return
    const x = dragX
    if (x > swipeThreshold) {
      setIsDragging(false)
      setDragX(0)
      await handleDecision("like")
      return
    }
    if (x < -swipeThreshold) {
      setIsDragging(false)
      setDragX(0)
      await handleDecision("pass")
      return
    }
    setIsDragging(false)
    setDragX(0)
  }

  useEffect(() => {
    async function loadGroups() {
      try {
        setLoading(true)
        const groupData = await fetchGroupAndMembersByPropertyId(id)

        if (!user) {
          setGroups(groupData)
          setLoading(false)
          return
        }

        const currentUserDoc = await getUserById(user.uid)
        if (!currentUserDoc || currentUserDoc.role !== "student") {
          setGroups(groupData)
          setLoading(false)
          return
        }

        const currentUser = currentUserDoc as StudentData
        const normalize = (val: number | null | undefined, min: number, max: number) => {
          if (val === null || val === undefined || isNaN(val)) return 0.5
          return (val - min) / (max - min)
        }

        const groupWithSimilarity: GroupWithSimilarity[] = groupData.map((group) => {
          const memberSimilarities = group.members
            .filter((m) => m.user.role === "student")
            .map((m) => {
              const member = m.user as StudentData
              const userBudget = currentUser.housingPreferences?.maxBudget ?? 0
              const memberBudget = member.housingPreferences?.maxBudget ?? 0
              const userLease = currentUser.housingPreferences?.leaseDuration
              const memberLease = member.housingPreferences?.leaseDuration
              const userVec = [normalize(userBudget, 100, 10000), normalize(userLease, 1, 36)]
              const memberVec = [normalize(memberBudget, 100, 10000), normalize(memberLease, 1, 36)]

              const lifestyleKeys: (keyof StudentData["lifestylePreferences"])[] = ["smoking", "pets", "quietHours"]
              const lifestyleMatches = lifestyleKeys.map((key) =>
                currentUser.lifestylePreferences[key] === member.lifestylePreferences[key] ? 1 : 0
              )

              const combinedUserVec = [...userVec, ...lifestyleMatches]
              const combinedMemberVec = [...memberVec, ...lifestyleMatches]
              let sim = cosineSimilarity(combinedUserVec, combinedMemberVec)
              sim = (sim + 1) / 2
              return sim
            })

          const avgSimilarity =
            memberSimilarities.length > 0
              ? memberSimilarities.reduce((a, b) => a + b, 0) / memberSimilarities.length
              : 0

          return {
            ...group,
            similarityScore: avgSimilarity,
          }
        })

        const sortedGroups = groupWithSimilarity.sort((a, b) => (b.similarityScore ?? 0) - (a.similarityScore ?? 0))
        setGroups(sortedGroups)
        setError(null)
      } catch (err) {
        console.error("Failed to fetch or compute groups:", err)
        setError("Failed to load group data.")
        setGroups([])
      } finally {
        setLoading(false)
      }
    }

    loadGroups()
  }, [id, user])

  const currentListing = groups[currentIndex]

  const handleApply = async () => {
    setLoading(true)
    setError(null)
    try {
      if (!user || !currentListing) return
      const applicationData: Omit<ApplicationData, "status" | "submittedAt" | "reviewedAt" | "rejectionReason"> = {
        groupId: currentListing.id,
        applicantId: user.uid,
        propertyId: currentListing.propertyId,
        ownerId: currentListing.creatorId,
      }
      await createApplication(applicationData)
    } catch (err) {
      setError("Failed to create application. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDecision = async (decision: "like" | "pass") => {
    if (currentIndex >= groups.length) return
    const listing = groups[currentIndex]
    if (decision === "like") {
      await handleApply()
      setLastSavedListing(listing)
      setIsSaved(true)
    }
    setCurrentIndex((prevIndex) => prevIndex + 1)
  }

  const viewProfile = (profile: GroupMemberWithUser) => {
    setSelectedProfile(profile)
    setIsProfileOpen(true)
  }

  if (loading) return <Loading message="Loading groups..." />
  if (error) return <ErrorPageComponent message={error} />

  return (
    <>
      <div className="bg-muted/5 text-foreground flex flex-col h-screen overflow-hidden">
        <Navigation />
        <main className="flex-1 flex flex-col items-center justify-center p-4 px-6">
          <div className="w-full max-w-sm">
            <Button variant="ghost" size="sm" className="mb-4 -ml-2" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            {currentListing ? (
              <>
                <div
                  className="relative select-none"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onPointerLeave={() => {
                    if (isDragging) handlePointerUp()
                  }}
                  style={{
                    transform: `translateX(${dragX}px) rotate(${dragX / 25}deg)`,
                    transition: isDragging ? "none" : "transform 200ms ease",
                  }}
                >
                  <Card className="w-full overflow-hidden shadow-lg flex flex-col">
                    <div className="relative h-56 md:h-64 rounded-lg">
                      <Image
                        src={currentListing.property.photos[0] || "/placeholder.svg"}
                        alt={currentListing.property.title}
                        fill
                        className="object-cover px-4"
                      />
                    </div>

                    <CardContent className="p-4 flex flex-col gap-2 bg-card">
                      <div className="space-y-1">
                        <h2 className="text-xl font-bold text-pretty">{currentListing.property.title}</h2>
                        <p className="text-muted-foreground text-xs flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {currentListing.property.address.street}
                        </p>
                      </div>

                      <div className="flex items-baseline justify-between">
                        <p className="text-xl font-semibold text-primary">
                          {currentListing.property.rent.currency} {' '}
                          {currentListing.property.rent.amount.toLocaleString()}
                          <span className="text-sm font-normal text-muted-foreground ml-1">
                            / {currentListing.property.rent.period.replace(/ly$/, "")}
                          </span>
                        </p>
                        {currentListing.similarityScore !== undefined && (
                          <p className="text-sm text-green-600 font-medium">
                            Match {Math.round((currentListing.similarityScore ?? 0) * 100)}%
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-foreground/80">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3 w-3" />
                          {currentListing.property.totalRooms} beds
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3 w-3" />
                          {currentListing.property.totalBathrooms} baths
                        </span>
                      </div>

                      {currentListing.members.length > 0 && (
                        <>
                          <Separator className="my-2" />
                          <div>
                            <h3 className="text-xs font-semibold text-foreground mb-2">You&apos;ll be living with</h3>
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
                                          src={roommate.user.profilePictureUrl || "/placeholder.svg"}
                                          alt={roommate.user.name}
                                        />
                                        <AvatarFallback>{roommate.user.name.charAt(0)}</AvatarFallback>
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

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <Badge variant="secondary" className="text-xs px-2 py-0.5">
                          {currentListing.preferences.gender}
                        </Badge>
                        <Badge variant="secondary" className="text-xs px-2 py-0.5">
                          {currentListing.preferences.pets}
                        </Badge>
                        <Badge variant="secondary" className="text-xs px-2 py-0.5">
                          {currentListing.preferences.smoking}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-3">
                    <span
                      className="text-xs font-medium text-muted-foreground/70 bg-background/70 rounded px-2 py-0.5"
                      aria-hidden
                      style={{ opacity: Math.max(0, Math.min(1, -dragX / 120)) }}
                    >
                      Pass
                    </span>
                    <span
                      className="text-xs font-medium text-muted-foreground/70 bg-background/70 rounded px-2 py-0.5"
                      aria-hidden
                      style={{ opacity: Math.max(0, Math.min(1, dragX / 120)) }}
                    >
                      Like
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
                    <ThumbsUp className="h-10 w-10 text-green-500" fill="currentColor" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center text-muted-foreground">
                <h2 className="text-2xl font-semibold">No more listings!</h2>
                <p>You&apos;ve seen all available listings in this area.</p>
                <Link href="/user/dashboard">
                  <Button className="mt-4">
                    Dashboard
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </main>
      </div>

      <Dialog open={isSaved} onOpenChange={setIsSaved}>
        <DialogContent className="sm:max-w-md text-center p-8">
          <DialogHeader className="text-center">
            <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4">
              <Home className="h-10 w-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-bold">Listing Saved!</DialogTitle>
            <DialogDescription className="mt-2 text-muted-foreground">
              You&apos;ve expressed interest in{" "}
              <span className="font-semibold text-foreground">{lastSavedListing?.groupName}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col space-y-2 mt-4">
            <Button size="lg" className="w-full" onClick={() => setIsSaved(false)}>
              View Listing Details
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setIsSaved(false)}>
              Keep Searching
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="sm:max-w-md p-0">
          {selectedProfile && (
            <>
              <DialogHeader className="p-6 pb-4">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage
                      src={selectedProfile.user.profilePictureUrl || "/placeholder.svg"}
                      alt={selectedProfile.user.name}
                    />
                    <AvatarFallback>{selectedProfile.user.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-2xl">{selectedProfile.user.name}</DialogTitle>
                    <DialogDescription>
                      {selectedProfile.user.role === "student" && selectedProfile.user.university}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="px-6 pb-6 space-y-4">
                <Separator />
                <p className="text-sm text-muted-foreground">
                  {selectedProfile.user.role === "student" && selectedProfile.user.bio}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    {selectedProfile.user.role === "student" && selectedProfile.user.lifestylePreferences.pets}
                  </Badge>
                  <Badge variant="secondary">
                    {selectedProfile.user.role === "student" && selectedProfile.user.lifestylePreferences.quietHours}
                  </Badge>
                  <Badge variant="secondary">
                    {selectedProfile.user.role === "student" && selectedProfile.user.lifestylePreferences.smoking}
                  </Badge>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}