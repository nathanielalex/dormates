// app/dashboard/page.tsx
"use client";

import { NextPage } from "next";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Context & Hooks
import { useAuth } from "@/context/AuthContext"; // Assuming AppUser is exported from AuthContext

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SearchIcon } from "lucide-react";
import Navigation from "@/components/ui/nav";
import MapView from "@/components/MapView";
import { getAllProperties } from "@/firebase/services/property";
import type { Property } from "@/types/property";
import { fetchGroupsByUserId } from "@/firebase/services/group";
import type { GroupWithMembersAndProperty } from "@/types/group";
import { Loading } from "@/components/Loading";
import { ChatWithUsers } from "@/types/chat";
import { fetchNewUserChats, fetchOldUserChats } from "@/firebase/services/chat";

// interface Member {
//   id: number;
//   name: string;
//   avatarUrl: string;
// }

// --- MOCK DATA (for other sections) ---
// const recentMatches = [
//   { id: 1, name: "Emily", avatarUrl: "/emily.jpg" },
//   { id: 2, name: "David", avatarUrl: "/david.jpg" },
//   { id: 3, name: "Sophia", avatarUrl: "/sophia.jpg" },
// ];

// interface NavigationProps {
//   showSearch?: boolean;
//   searchPlaceholder?: string;
//   onSearchChange?: (value: string) => void;
// }

// const recentMessages = [
//   {
//     id: 101,
//     name: "Emily",
//     text: "For sure! Are you free sometime this week?",
//     avatarUrl: "/emily.jpg",
//   },
// ];

// --- END MOCK DATA ---

const UserDashboardPage: NextPage = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState<Property[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [groups, setGroups] = useState<GroupWithMembersAndProperty[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [chats, setChats] = useState<ChatWithUsers[]>([]);
  const [newMatches, setNewMatches] = useState<ChatWithUsers[]>([]);
  const [, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (!user) {
      console.log("please sign in first");
      return;
    }

    const loadChats = async () => {
      try {
        const [userChats, newChats] = await Promise.all([
          fetchOldUserChats(user.uid),
          fetchNewUserChats(user.uid),
        ]);

        setChats(userChats);
        setNewMatches(newChats);
      } catch (err) {
        const errorMessage = `Failed to fetch user chats: ${err}`;
        console.error(errorMessage);
        setError("An error occurred while fetching chats.");
      } finally {
        // setIsLoading(false);
      }
    };

    loadChats();
  }, [user]);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login"); // Redirect unauthenticated users
      } else if (user.role === "owner") {
        router.push("/dashboard/owner"); // Redirect owners to their specific dashboard
      }
      // Students will continue to render this page
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const allProperties = await getAllProperties();
        const available = allProperties.filter((property) => property.isAvailable);

        const sorted = available.sort((a, b) => {
          const getTime = (value: Property["createdAt"]) => {
            if (!value) return 0;
            if (value instanceof Date) {
              return value.getTime();
            }
            if (typeof value === "object" && "toDate" in value) {
              try {
                return (value as { toDate: () => Date }).toDate().getTime();
              } catch (error) {
                console.error("Failed to convert timestamp", error);
                return 0;
              }
            }
            return 0;
          };

          return getTime(b.createdAt) - getTime(a.createdAt);
        });

        setListings(sorted.slice(0, 3));
      } catch (error) {
        console.error("Error fetching listings: ", error);
      } finally {
        setListingsLoading(false);
      }
    };

    fetchListings();
  }, []);

  useEffect(() => {
    const fetchGroups = async () => {
      if (!user?.uid) {
        setGroupsLoading(false);
        return;
      }

      try {
        const userGroups = await fetchGroupsByUserId(user.uid);
        setGroups(userGroups);
      } catch (error) {
        console.error("Error fetching groups: ", error);
      } finally {
        setGroupsLoading(false);
      }
    };

    if (user?.uid) {
      fetchGroups();
    }
  }, [user]);

  // Show a loading screen while user data is being fetched or if the user is an owner being redirected
  if (loading || !user || user.role === "owner") {
    return <Loading message="Loading..." />
  }

  // Ensure user.name and user.profilePictureUrl are available for display
  const userName = user.name || user.email?.split("@")[0] || "User"; // Fallback name
  const listingCards = listings.map((listing) => ({
    id: listing.id,
    title: listing.title,
    price: listing.rent?.amount,
    imageUrl: listing.photos?.[0] || "/placeholder-1.jpg",
    rentPeriod: listing.rent?.period ?? "month",
    city: listing.address?.city,
  }));

  return (
    <div className="bg-muted/5 min-h-screen">
      {/* Navigation component should also use `useAuth` to display the user's avatar */}
      <Navigation />

      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="mb-4">
          <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-3">
            <Card>
              <CardHeader className="">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-lg">Explore Housing</CardTitle>
                    <CardDescription className="text-xs">
                      Browse available properties on the map
                    </CardDescription>
                  </div>
                  <Link href="/housing/search" className="w-1/2">
                    <Button
                      size="lg"
                      className="w-full text-base font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] bg-gradient-to-r from-primary to-primary/80"
                    >
                      <SearchIcon className="h-5 w-5 mr-2" />
                      Start Your Advanced Search
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="">
                {listingsLoading ? (
                  <p className="text-sm text-muted-foreground">
                    Loading listings...
                  </p>
                ) : listingCards.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No listings available yet. Check back soon!
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="h-[280px] rounded-lg overflow-hidden border">
                      <MapView
                        listings={listings.map((p) => ({
                          id: p.id,
                          title: p.title || "Listing",
                          price: p.rent?.amount ?? 0,
                          coordinates: [
                            p.geoLocation.coordinates[1],
                            p.geoLocation.coordinates[0],
                          ],
                        }))}
                        hoveredListingId={null}
                      />
                    </div>
                    <div className="space-y-2 max-h-[340px] overflow-y-auto pr-2">
                      {listingCards.map((listing) => (
                        <Link key={listing.id} href="/housing/search">
                          <div className="flex items-center gap-3 p-2 rounded-lg border-2 hover:border-primary transition-colors cursor-pointer bg-card hover:shadow-md">
                            <Image
                              src={listing.imageUrl}
                              alt={listing.title}
                              width={70}
                              height={70}
                              className="rounded-md object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">
                                {listing.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-xs text-muted-foreground font-medium">
                                  {listing.price
                                    ? `IDR ${listing.price.toLocaleString()}/${listing.rentPeriod.replace(
                                        /ly$/,
                                        ""
                                      )}`
                                    : "Price upon request"}
                                </p>
                                {listing.city && (
                                  <>
                                    <span className="text-muted-foreground">
                                      •
                                    </span>
                                    <p className="text-xs text-muted-foreground">
                                      {listing.city}
                                    </p>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column (Student Specific) */}
          <div className="lg:col-span-1 space-y-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Recent Messages</CardTitle>
                  {/* <CardDescription className="text-xs">
                    {recentMessages.length} unread
                  </CardDescription> */}
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/chat">View All</Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-3">
                <div className="space-y-2">
                  {chats.length > 0 ? (
                    chats.map((msg) => (
                      <div key={msg.id} className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={msg.otherUser.profilePictureUrl}
                            className="object-cover"
                          />
                          <AvatarFallback>
                            {msg.otherUser.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">
                            {msg.otherUser.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {msg.lastMessage?.text}
                          </p>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="border shrink-0"
                        >
                          Reply
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center">
                      No messages yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">New Matches</CardTitle>
                  <CardDescription className="text-xs">
                    Start a conversation
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/chat">View All</Link>
                </Button>
              </CardHeader>
              <CardContent className="flex gap-3 overflow-x-auto pb-2">
                {newMatches.length > 0 ? (
                  newMatches.map((match) => (
                    <div
                      key={match.id}
                      className="flex flex-col items-center gap-2 flex-shrink-0 text-center cursor-pointer"
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={match.otherUser.profilePictureUrl}
                          className="object-cover"
                        />
                        <AvatarFallback>
                          {match.otherUser.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-xs font-medium">
                        {match.otherUser.name}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center">
                    No new matches.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">My Groups</CardTitle>
                    <CardDescription className="text-xs">
                      The groups you&apos;ve made
                    </CardDescription>
                  </div>
                  <Link href="/user/tenant">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="">
                {groupsLoading ? (
                  <p className="text-sm text-muted-foreground">
                    Loading groups...
                  </p>
                ) : groups.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No groups yet. Create one to get started!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {groups.map((group) => (
                      <div
                        key={group.id}
                        className="flex items-start gap-3 p-3 rounded-lg border hover:border-primary/50 transition-colors cursor-pointer relative"
                      >
                        <Image
                          src={
                            group.property.photos?.[0] || "/placeholder-1.jpg"
                          }
                          alt={group.property.title || "Property"}
                          width={100}
                          height={100}
                          className="rounded-md object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm line-clamp-2">
                            {group.property.title}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {group.property.address?.street},{" "}
                            {group.property.address?.city}
                          </p>
                          <div className="mt-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                              {group.currentSize}/{group.maxSize} spots filled
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboardPage;
