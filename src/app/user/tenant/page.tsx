"use client";

import { NextPage } from "next";
import Link from "next/link";
import { useEffect, useState } from "react";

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
import { Users, PlusCircle, MoreHorizontal, ArrowLeft } from "lucide-react";
import Navigation from "@/components/ui/nav";
import { GroupWithMembersAndProperty } from "@/types/group";
import { consentApplicant, fetchGroupsByUserId } from "@/firebase/services/group";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Loading } from "@/components/Loading";
import ErrorPageComponent from "@/components/Error";

const MyGroupsPage: NextPage = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<GroupWithMembersAndProperty[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadGroup() {
      if (!user?.uid) {
        setLoading(false);
        console.log("You must sign in first");
        return;
      }

      try {
        setLoading(true);
        const groupData = await fetchGroupsByUserId(user.uid);
        setGroups(groupData);
        setError(null);
      } catch (err) {
        const message = `Failed to fetch groups: ${err}`;
        console.error(message);
        toast("Failed to fetch group data.");
        setError(message);
        setGroups([]);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      loadGroup();
    }
  }, [user]);

  const handleApply = async (groupId: string, applicantId: string) => {
    setLoading(true);
    setError(null);
    try {
      if (!groupId || !applicantId) {
        setError("Missing groupId or applicantId");
        return;
      }
      await consentApplicant(groupId, applicantId);
      if (user?.uid) {
        const updatedGroups = await fetchGroupsByUserId(user.uid);
        setGroups(updatedGroups);
      }
    } catch (err) {
      setError("Failed to update status. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Loading your groups..." />;
  if (error) return <ErrorPageComponent message={error} />;
  if (!user)
    return (
      <div className="p-8 text-center">Please log in to see your groups.</div>
    );

  return (
    <div className="bg-muted/5 min-h-screen">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <Link href="/user/dashboard">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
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
        </div>

        {groups.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((group) => {
              const spotsLeft = group.maxSize - group.currentSize;
              const isCreator = user.uid === group.creatorId;
              const memberIndex = group.members.findIndex(
                (member) => member.userId === user.uid
              );

              return (
                <Card key={group.id} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {group.property.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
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
                          {spotsLeft > 0
                            ? `${spotsLeft} ${
                                spotsLeft === 1 ? "spot" : "spots"
                              } left`
                            : "Group is full"}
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
                                <p>
                                  {member.user.name}
                                  {member.userId === user.uid && " (You)"}
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                        </TooltipProvider>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-2">
                        Group Preferences
                      </h4>
                      <div className="flex flex-wrap gap-2">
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
                    <Separator />
                    {group.members[memberIndex].applyConsent ? (
                      <h4 className="text-sm font-semibold">
                        You have agreed to apply together with the group
                      </h4>
                    ) : (
                      <div className="flex flex-row items-center space-x-2">
                        <h4 className="text-sm font-semibold">
                          Agree to live with group?
                        </h4>
                        <Button
                          onClick={() => handleApply(
                            group.id,
                            group.members[memberIndex].userId
                          )}
                        >
                          Agree Apply
                        </Button>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="bg-muted/5 p-4 flex justify-between items-center">
                    {/* --- FIX STARTS HERE --- */}
                    {isCreator && (
                      <Link href={`/listing/roommate/${group.id}`}>
                        <Button variant="outline">
                          Check Interested Users
                        </Button>
                      </Link>
                    )}
                    {/* --- FIX ENDS HERE --- */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {isCreator && (
                          <>
                            <DropdownMenuItem>Edit Group</DropdownMenuItem>
                            <DropdownMenuItem>Invite Members</DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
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
          <div className="text-center py-20 bg-card rounded-lg border">
            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">
              You haven&apos;t joined any groups yet
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Create or join a group to find your perfect roommates.
            </p>
            <Button className="mt-6">
              <PlusCircle className="mr-2 h-4 w-4" /> Create a Group
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default MyGroupsPage;
