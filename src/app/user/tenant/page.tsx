// app/my-groups/page.tsx
"use client";

import { NextPage } from "next";
import Link from "next/link";

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  PlusCircle,
  MoreHorizontal,
  ArrowLeft,
} from "lucide-react";
import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";
import { GroupWithMembersAndProperty } from "@/types/group";
import { fetchGroupAndMembersByCreatorId } from "@/firebase/services/group";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Loading } from "@/components/Loading";
import ErrorPageComponent from "@/components/Error";

// --- TYPE DEFINITIONS & MOCK DATA ---
// interface Member {
//   id: number;
//   name: string;
//   avatarUrl: string;
// }

// interface Group {
//   id: number;
//   unitName: string;
//   unitDescription: string;
//   totalSpots: number;
//   currentMembers: Member[];
//   preferences: string[];
// }

// const mockGroups: Group[] = [
//   {
//     id: 1,
//     unitName: "Group for 123 University Ave, Apt 2B",
//     unitDescription: "3 Bedroom / 2 Bath Apartment",
//     totalSpots: 3,
//     currentMembers: [
//       {
//         id: 101,
//         name: "Nathaniel (You)",
//         avatarUrl: "/placeholder-my-avatar.jpg",
//       },
//       { id: 102, name: "Emily Carter", avatarUrl: "/placeholder-avatar-5.jpg" },
//     ],
//     preferences: ["Clean", "Studious", "Non-smoker", "Quiet Hours"],
//   },
//   {
//     id: 2,
//     unitName: "Starting group for The Hub Apartments",
//     unitDescription: "4 Bedroom / 4 Bath Townhouse",
//     totalSpots: 4,
//     currentMembers: [
//       {
//         id: 101,
//         name: "Nathaniel (You)",
//         avatarUrl: "/placeholder-my-avatar.jpg",
//       },
//     ],
//     preferences: ["Social", "Pet Friendly", "Clean", "Night Owl"],
//   },
// ];

// const user = {
//   name: "Nathaniel",
//   avatarUrl: "/placeholder-my-avatar.jpg",
// };
// --- END MOCK DATA ---

const MyGroupsPage: NextPage = () => {
  // const router = useRouter();
  const { user } = useAuth();
  // const [groupMockData, setGroupMockData] = useState(mockGroups);

  const [groups, setGroups] = useState<GroupWithMembersAndProperty[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadGroup() {

      if(!user) {
        console.log("you must sign in first")
        return
      }

      try {
        setLoading(true);
        const groupData = await fetchGroupAndMembersByCreatorId(user?.uid);
        setGroups(groupData);
        console.log(groupData);
        setError(null);
      } catch (err) {
        const message = `Failed to fetch group: ${err}`;
        console.error(message);
        toast("Failed to fetch group data.");
        setError(message);
        setGroups([]);
      } finally {
        setLoading(false);
      }
    }

    loadGroup();
  }, [user]);

  if (loading) return <Loading message="Loading group data..."/>;
  if (error) return <ErrorPageComponent message={error}/>;

  return (
    <div className="bg-muted/5 min-h-screen">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <Link href="/user/dashboard">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>

        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start mb-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">My Roommate Groups</h1>
            <p className="text-muted-foreground">
              Manage your groups, check interested users, and find your future
              roommates.
            </p>
          </div>
          {/* <Link href="/listing/roommate">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Create a New Group
            </Button>
          </Link> */}
        </div>

        {groups.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((group) => {
              const spotsLeft = group.maxSize - group.currentSize;
              return (
                <Card key={group.id} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {group.property.title}
                    </CardTitle>
                    <CardDescription>
                      {group.property.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2">
                        Group Status
                      </h4>
                      <div className="flex items-center text-primary font-bold">
                        <Users className="mr-2 h-5 w-5" />
                        <span>
                          {spotsLeft} {spotsLeft === 1 ? "spot" : "spots"} left
                          to fill
                        </span>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-2">
                        Current Members ({group.currentSize}/{group.maxSize})
                      </h4>
                      <div className="flex items-center -space-x-2">
                        <TooltipProvider>
                          {group.members.map((member) => (
                            <Tooltip key={member.userId}>
                              <TooltipTrigger>
                                <Avatar className="border-2 border-background">
                                  <AvatarImage
                                    src={member.user.profilePictureUrl}
                                    alt={member.user.name}
                                  />
                                  <AvatarFallback>
                                    {member.user.name.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{member.user.name}</p>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                        </TooltipProvider>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-2">
                        Looking for someone who is...
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {/* {group.preferences.map((pref) => (
                          <Badge key={pref} variant="secondary">
                            {pref}
                          </Badge>
                        ))} */}
                        <Badge variant="secondary">
                          {group.preferences.gender}
                        </Badge>
                        <Badge variant="secondary">
                          {group.preferences.pets}
                        </Badge>
                        <Badge variant="secondary">
                          {group.preferences.smoking}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-muted/5 p-4 flex justify-between items-center">
                    <div className="flex space-x-2">
                      <Link href={`/listing/roommate/${group.id}`}>
                        <Button>Check Interested Users</Button>
                      </Link>
                      <Button>Submit application</Button>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Edit Group</DropdownMenuItem>
                        <DropdownMenuItem>Invite Members</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-500">
                          Leave Group
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          // Empty State
          <div className="text-center py-20 bg-card rounded-lg border">
            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">
              You&apos;re not part of any groups yet
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Create or join a group to find your perfect roommates.
            </p>
            <Button className="mt-6">
              <PlusCircle className="mr-2 h-4 w-4" /> Create Your First Group
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default MyGroupsPage;
