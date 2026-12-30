"use client";

import { NextPage } from "next";
import Link from "next/link";
import Image from "next/image";
import { getPropertyPrimaryImage } from "@/lib/images";
import { formatCurrency, formatRentPeriod } from "@/lib/currency";
import { useEffect, useState } from "react";

import { useAuthGuard } from "@/components/AuthGuard";
import { Loading } from "@/components/Loading";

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
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-muted/20 text-sm text-muted-foreground">
      Loading map...
    </div>
  ),
});
import type { Property } from "@/types/property";
import type { GroupWithMembersAndProperty } from "@/types/group";
import type { ChatWithUsers } from "@/types/chat";

import { getAllProperties } from "@/firebase/services/property";
import { fetchGroupsByUserId } from "@/firebase/services/group";
import { fetchOldUserChats, fetchNewUserChats } from "@/firebase/services/chat";

const UserDashboardPage: NextPage = () => {
  const { user, isAuthorized } = useAuthGuard({ allowedRoles: ["student"] });

  const [listings, setListings] = useState<Property[]>([]);
  const [groups, setGroups] = useState<GroupWithMembersAndProperty[]>([]);
  const [chats, setChats] = useState<ChatWithUsers[]>([]);
  const [newMatches, setNewMatches] = useState<ChatWithUsers[]>([]);

  const [listingsLoading, setListingsLoading] = useState(true);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(true);

  useEffect(() => {
    if (!isAuthorized) return;

    const fetchListings = async () => {
      try {
        const allProperties = await getAllProperties();
        const available = allProperties.filter((property) => property.isAvailable);
        const sorted = available.sort((a, b) => {
          const getTime = (value: Property["createdAt"]) => {
            if (!value) return 0;
            if (value instanceof Date) return value.getTime();
            if (typeof value === "object" && "toDate" in value) {
              try {
                return (value as { toDate: () => Date }).toDate().getTime();
              } catch (error) {
                console.log(error)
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
  }, [isAuthorized]);

  useEffect(() => {
    if (!isAuthorized || !user?.uid) {
      return;
    }

    const uid = user.uid;
    const fetchUserData = async () => {
      try {
        setGroupsLoading(true);
        setChatLoading(true);
        const [userGroups, userChats, userNewMatches] = await Promise.all([
          fetchGroupsByUserId(uid),
          fetchOldUserChats(uid),
          fetchNewUserChats(uid),
        ]);
        setGroups(userGroups);
        setChats(userChats);
        setNewMatches(userNewMatches);
      } catch (error) {
        console.error("Error fetching user data: ", error);
      } finally {
        setGroupsLoading(false);
        setChatLoading(false);
      }
    };

    fetchUserData();
  }, [isAuthorized, user]);

  if (!isAuthorized || !user) {
    return <Loading message="Loading dashboard..." />;
  }

  const userName = user.name || user.email?.split("@")[0] || "User";
  const listingCards = listings.map((listing) => ({
    id: listing.id,
    title: listing.title,
    price: listing.rent?.amount,
    currency: listing.rent?.currency,
    imageUrl: getPropertyPrimaryImage(listing.photos),
    rentPeriod: listing.rent?.period ?? "month",
    city: listing.address?.city,
  }));

  return (
    <div className="bg-muted/5 min-h-screen">
      <Navigation />

      <main className="container mx-auto px-4 pb-8 pt-24 md:px-6 lg:px-8 lg:pt-28">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-3">
            <Card>
              <CardHeader>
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
              <CardContent>
                {listingsLoading ? (
                  <p className="text-sm text-muted-foreground">Loading listings...</p>
                ) : listingCards.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No listings available yet. Check back soon!</p>
                ) : (
                  <div className="space-y-3">
                    <div className="h-[280px] rounded-lg overflow-hidden border relative z-0">
                      <MapView
                        listings={listings.map((p) => ({
                          id: p.id,
                          title: p.title || "Listing",
                          price: p.rent?.amount ?? 0,
                          currency: p.rent?.currency,
                          rentPeriod: p.rent?.period,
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
                        <Link key={listing.id} href={`/housing/${listing.id}`}>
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
                                    ? `${formatCurrency(
                                        listing.price,
                                        listing.currency
                                      )}/${formatRentPeriod(listing.rentPeriod)}`
                                    : "Price upon request"}
                                </p>
                                {listing.city && (
                                  <>
                                    <span className="text-muted-foreground">•</span>
                                    <p className="text-xs text-muted-foreground">{listing.city}</p>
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

          <div className="lg:col-span-1 space-y-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Recent Messages</CardTitle>
                  <CardDescription className="text-xs">
                    {chats.length > 0 ? `${chats.length} conversations` : "No recent messages"}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/chat">View All</Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-3">
                {chatLoading ? <p className="text-xs text-muted-foreground">Loading messages...</p> : (
                  <div className="space-y-2">
                    {chats.length > 0 ? chats.slice(0, 1).map((chat) => (
                      <div key={chat.id} className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={chat.otherUser.profilePictureUrl} className="object-cover" />
                          <AvatarFallback>{chat.otherUser.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">{chat.otherUser.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{chat.lastMessage?.text}</p>
                        </div>
                        <Button variant="secondary" size="sm" className="border shrink-0" asChild>
                           <Link href={`/chat`}>Reply</Link>
                        </Button>
                      </div>
                    )) : <p className="text-xs text-muted-foreground">No messages yet.</p>}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">New Matches</CardTitle>
                  <CardDescription className="text-xs">Start a conversation</CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/chat">View All</Link>
                </Button>
              </CardHeader>
              <CardContent className="flex gap-3 overflow-x-auto pb-2">
                {chatLoading ? <p className="text-xs text-muted-foreground">Loading matches...</p> : (
                  newMatches.length > 0 ? newMatches.map((match) => (
                    <Link href={`/chat`} key={match.id}>
                      <div className="flex flex-col items-center gap-2 flex-shrink-0 text-center cursor-pointer">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={match.otherUser.profilePictureUrl} className="object-cover" />
                          <AvatarFallback>{match.otherUser.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <p className="text-xs font-medium">{match.otherUser.name}</p>
                      </div>
                    </Link>
                  )) : <p className="text-xs text-muted-foreground">No new matches.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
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
              <CardContent>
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
                          src={getPropertyPrimaryImage(group.property.photos)}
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