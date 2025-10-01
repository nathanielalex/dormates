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
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  PlusCircle,
  Settings,
  LogOut,
  User as UserIcon,
  LayoutGrid,
  MoreHorizontal,
  ArrowLeft,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";

// --- TYPE DEFINITIONS & MOCK DATA ---
interface Member {
  id: number;
  name: string;
  avatarUrl: string;
}

interface Group {
  id: number;
  unitName: string;
  unitDescription: string;
  totalSpots: number;
  currentMembers: Member[];
  preferences: string[];
}

const mockGroups: Group[] = [
  {
    id: 1,
    unitName: "Group for 123 University Ave, Apt 2B",
    unitDescription: "3 Bedroom / 2 Bath Apartment",
    totalSpots: 3,
    currentMembers: [
      {
        id: 101,
        name: "Nathaniel (You)",
        avatarUrl: "/placeholder-my-avatar.jpg",
      },
      { id: 102, name: "Emily Carter", avatarUrl: "/placeholder-avatar-5.jpg" },
    ],
    preferences: ["Clean", "Studious", "Non-smoker", "Quiet Hours"],
  },
  {
    id: 2,
    unitName: "Starting group for The Hub Apartments",
    unitDescription: "4 Bedroom / 4 Bath Townhouse",
    totalSpots: 4,
    currentMembers: [
      {
        id: 101,
        name: "Nathaniel (You)",
        avatarUrl: "/placeholder-my-avatar.jpg",
      },
    ],
    preferences: ["Social", "Pet Friendly", "Clean", "Night Owl"],
  },
];

const user = {
  name: "Nathaniel",
  avatarUrl: "/placeholder-my-avatar.jpg",
};
// --- END MOCK DATA ---

const MyGroupsPage: NextPage = () => {
  const router = useRouter();
  const [groups, setGroups] = useState(mockGroups);

  return (
    <div className="bg-muted/40 min-h-screen">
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
          <Link href="/listing/roommate">
            <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Create a New Group
          </Button>
          </Link>

        </div>

        {groups.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((group) => {
              const spotsLeft = group.totalSpots - group.currentMembers.length;
              return (
                <Card key={group.id} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-lg">{group.unitName}</CardTitle>
                    <CardDescription>{group.unitDescription}</CardDescription>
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
                        Current Members ({group.currentMembers.length}/
                        {group.totalSpots})
                      </h4>
                      <div className="flex items-center -space-x-2">
                        <TooltipProvider>
                          {group.currentMembers.map((member) => (
                            <Tooltip key={member.id}>
                              <TooltipTrigger>
                                <Avatar className="border-2 border-background">
                                  <AvatarImage
                                    src={member.avatarUrl}
                                    alt={member.name}
                                  />
                                  <AvatarFallback>
                                    {member.name.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{member.name}</p>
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
                        {group.preferences.map((pref) => (
                          <Badge key={pref} variant="secondary">
                            {pref}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-muted/50 p-4 flex justify-between items-center">
                    <Link href="/listing/match">
                      <Button>
                        Check Interested Users
                      </Button>
                    </Link>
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
              You're not part of any groups yet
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
