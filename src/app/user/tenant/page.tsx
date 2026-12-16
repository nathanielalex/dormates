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
import {
  GroupPreferences,
  GroupWithMembersAndProperty,
} from "@/types/group";
import {
  consentApplicant,
  fetchGroupsByUserId,
  leaveGroup,
  updateGroup,
} from "@/firebase/services/group";
import { useAuthGuard } from "@/components/AuthGuard";
import { toast } from "sonner";
import { Loading } from "@/components/Loading";
import ErrorPageComponent from "@/components/Error";
import { buildGroupInvitePath } from "@/lib/search";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MyGroupsPage: NextPage = () => {
  const { user, isAuthorized } = useAuthGuard({ allowedRoles: ["student"] });
  const [groups, setGroups] = useState<GroupWithMembersAndProperty[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [groupToLeave, setGroupToLeave] =
    useState<GroupWithMembersAndProperty | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const [editingGroup, setEditingGroup] =
    useState<GroupWithMembersAndProperty | null>(null);
  const [editMaxSize, setEditMaxSize] = useState<number>(2);
  const [editDescription, setEditDescription] = useState("");
  const [editPreferences, setEditPreferences] = useState<GroupPreferences>({
    gender: "Any",
    smoking: "No",
    pets: "No",
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  useEffect(() => {
    if (!isAuthorized || !user?.uid) return;

    async function loadGroup(uid: string) {
      try {
        setLoading(true);
        const groupData = await fetchGroupsByUserId(uid);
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

    loadGroup(user.uid);
  }, [isAuthorized, user]);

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

  const handleOpenEdit = (group: GroupWithMembersAndProperty) => {
    setEditingGroup(group);
    setEditMaxSize(group.maxSize);
    setEditDescription(group.description);
    setEditPreferences({ ...group.preferences });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGroup) return;

    const trimmedDescription = editDescription.trim();
    if (!trimmedDescription) {
      toast.error("Please provide a group description.");
      return;
    }

    if (editMaxSize < editingGroup.currentSize) {
      toast.error(
        `Max group size cannot be smaller than current member count (${editingGroup.currentSize}).`
      );
      return;
    }

    setIsSavingEdit(true);
    try {
      await updateGroup(editingGroup.id, {
        description: trimmedDescription,
        maxSize: editMaxSize,
        preferences: editPreferences,
      });

      const nextStatus: GroupWithMembersAndProperty["status"] =
        editingGroup.status === "applied"
          ? "applied"
          : editingGroup.currentSize >= editMaxSize
            ? "full"
            : "forming";

      setGroups((prev) =>
        prev.map((g) =>
          g.id === editingGroup.id
            ? {
                ...g,
                description: trimmedDescription,
                maxSize: editMaxSize,
                preferences: { ...editPreferences },
                status: nextStatus,
              }
            : g
        )
      );
      setEditingGroup(null);
      toast.success("Group updated!");
    } catch (err) {
      console.error("Failed to update group:", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to update group."
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmLeave = async () => {
    if (!groupToLeave || !user?.uid) return;

    setIsLeaving(true);
    try {
      await leaveGroup(groupToLeave.id, user.uid);
      setGroups((prev) => prev.filter((g) => g.id !== groupToLeave.id));
      setGroupToLeave(null);
      toast.success("You have left the group.");
    } catch (err) {
      console.error("Failed to leave group:", err);
      toast.error("Failed to leave group. Please try again.");
    } finally {
      setIsLeaving(false);
    }
  };

  const handleInviteMembers = async (propertyId: string) => {
    try {
      const inviteUrl = `${window.location.origin}${buildGroupInvitePath(propertyId)}`;
      await navigator.clipboard.writeText(inviteUrl);
      toast.success("Invite link copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy invite link:", err);
      toast.error("Failed to copy invite link.");
    }
  };

  if (!isAuthorized || !user) return <Loading message="Checking access..." />;
  if (loading) return <Loading message="Loading your groups..." />;
  if (error) return <ErrorPageComponent message={error} />;

  return (
    <div className="bg-muted/5 min-h-screen">
      <Navigation />

      <main className="container mx-auto px-4 pt-24 pb-8">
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
              const currentMember = group.members.find(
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
                    {currentMember && (
                      <>
                        <Separator />
                        {currentMember.applyConsent ? (
                          <h4 className="text-sm font-semibold">
                            You have agreed to apply together with the group
                          </h4>
                        ) : (
                          <div className="flex flex-row items-center space-x-2">
                            <h4 className="text-sm font-semibold">
                              Agree to live with group?
                            </h4>
                            <Button
                              onClick={() =>
                                handleApply(group.id, currentMember.userId)
                              }
                            >
                              Agree Apply
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                  <CardFooter className="bg-muted/5 p-4 flex justify-between items-center">
                    {isCreator ? (
                      <Link href={`/listing/roommate/${group.id}`}>
                        <Button variant="outline">
                          Check Interested Users
                        </Button>
                      </Link>
                    ) : (
                      <div />
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {isCreator && (
                          <>
                            <DropdownMenuItem
                              onSelect={() => handleOpenEdit(group)}
                            >
                              Edit Group
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                handleInviteMembers(group.propertyId)
                              }
                            >
                              Invite Members
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem
                          className="text-red-500"
                          onSelect={() => setGroupToLeave(group)}
                        >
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
              Browse properties to start a new group or join an existing one.
            </p>
            <Button asChild className="mt-6">
              <Link href="/housing/search">
                <PlusCircle className="mr-2 h-4 w-4" /> Browse Housing to Create a Group
              </Link>
            </Button>
          </div>
        )}
      </main>

      <AlertDialog
        open={Boolean(groupToLeave)}
        onOpenChange={(open) => {
          if (!open && !isLeaving) {
            setGroupToLeave(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave this group?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be removed from{" "}
              <span className="font-medium text-foreground">
                {groupToLeave?.property.title}
              </span>
              . You can rejoin later if spots remain available.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLeaving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmLeave}
              disabled={isLeaving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLeaving ? "Leaving..." : "Leave Group"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={Boolean(editingGroup)}
        onOpenChange={(open) => {
          if (!open && !isSavingEdit) {
            setEditingGroup(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
            <DialogDescription>
              Update group size, preferences, and description for{" "}
              {editingGroup?.property.title}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-max-size">Max Group Size</Label>
              <Input
                id="edit-max-size"
                type="number"
                min={editingGroup?.currentSize ?? 1}
                max={10}
                value={editMaxSize}
                onChange={(e) => setEditMaxSize(Number(e.target.value))}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select
                  value={editPreferences.gender}
                  onValueChange={(value) =>
                    setEditPreferences((prev) => ({
                      ...prev,
                      gender: value as GroupPreferences["gender"],
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any">Any</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Smoking</Label>
                <Select
                  value={editPreferences.smoking}
                  onValueChange={(value) =>
                    setEditPreferences((prev) => ({
                      ...prev,
                      smoking: value as GroupPreferences["smoking"],
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="No">No</SelectItem>
                    <SelectItem value="Yes">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Pets</Label>
                <Select
                  value={editPreferences.pets}
                  onValueChange={(value) =>
                    setEditPreferences((prev) => ({
                      ...prev,
                      pets: value as GroupPreferences["pets"],
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="No">No</SelectItem>
                    <SelectItem value="Yes">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                rows={4}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingGroup(null)}
                disabled={isSavingEdit}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSavingEdit}>
                {isSavingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyGroupsPage;
