"use client";

import { NextPage } from "next";
import { useEffect, useState } from "react";
import { getUserById, updateUser } from "@/firebase/services/users";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Save, Loader2, User as UserIcon, GraduationCap, Home, Sparkles, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthGuard } from "@/components/AuthGuard";
import { getDashboardPathForRole } from "@/lib/authGuard";
import { Loading } from "@/components/Loading";
import { OwnerData, StudentData, UserAccount } from "@/types/user";
import { Separator } from "@/components/ui/separator";

const ProfilePage: NextPage = () => {
  const { user: authUser, isAuthorized } = useAuthGuard();
  const router = useRouter();
  const [userData, setUserData] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state for Student
  const [name, setName] = useState("");
  const [university, setUniversity] = useState("");
  const [major, setMajor] = useState("");
  const [hometown, setHometown] = useState("");
  const [bio, setBio] = useState("");
  const [profilePictureUrl, setProfilePictureUrl] = useState("");

  // Housing preferences
  const [maxBudget, setMaxBudget] = useState(0);
  const [leaseDuration, setLeaseDuration] = useState(0);
  const [roomType, setRoomType] = useState("Private");

  // Lifestyle preferences

  const [smoking, setSmoking] = useState("No");
  const [pets, setPets] = useState("No");
  const [quietHours, setQuietHours] = useState("10 PM - 8 AM");

  // Form state for Owner

  const [companyName, setCompanyName] = useState("");
  const [contactNumber, setContactNumber] = useState("");

  useEffect(() => {
    if (!isAuthorized || !authUser) return;

    const fetchUserData = async () => {
      try {
        const data = await getUserById(authUser.uid);
        if (data) {
          setUserData(data);
          setName(data.name || "");

          if (data.role === "student") {
            const studentData = data as StudentData;
            setUniversity(studentData.university || "");
            setMajor(studentData.major || "");
            setHometown(studentData.hometown || "");
            setBio(studentData.bio || "");
            setMaxBudget(studentData.housingPreferences.maxBudget || 0);
            setLeaseDuration(studentData.housingPreferences.leaseDuration || 0);
            setRoomType(studentData.housingPreferences.roomType || "Private");
            setSmoking(studentData.lifestylePreferences.smoking || "No");
            setPets(studentData.lifestylePreferences.pets || "No");
            setQuietHours(studentData.lifestylePreferences.quietHours || "10 PM - 8 AM");
            setProfilePictureUrl(studentData.profilePictureUrl || "");
          } else if (data.role === "owner") {
            const ownerData = data as OwnerData;
            setCompanyName(ownerData.companyName || "");
            setContactNumber(ownerData.contactNumber || "");
            setProfilePictureUrl(ownerData.profilePictureUrl || "");
          }
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [isAuthorized, authUser]);

  const handleSave = async () => {
    if (!authUser || !userData) return;

    setSaving(true);
    try {
      let updatedData: Partial<StudentData | OwnerData>;

      if (userData.role === "student") {
        updatedData = {
          name,
          university,
          major,
          hometown,
          bio,
          profilePictureUrl,
          housingPreferences: {
            maxBudget,
            leaseDuration,
            roomType,
          },
          lifestylePreferences: {
            smoking,
            pets,
            quietHours,
          },
        };
      } else {
        updatedData = {
          name,
          companyName,
          contactNumber,
          profilePictureUrl,
        };
      }

      await updateUser(authUser.uid, updatedData);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthorized) {
    return <Loading message="Checking access..." />;
  }

  if (loading) {
    return (
      <div className="bg-muted/5 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-muted/5 min-h-screen pb-20">
      <Navigation />
      
      {/* Added pt-28 to push content down below the fixed navbar */}
      <main className="container mx-auto px-4 pb-8 pt-28 md:px-8 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
            <p className="text-muted-foreground mt-1">Manage your personal information and preferences</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              onClick={() =>
                router.push(getDashboardPathForRole(userData?.role ?? authUser?.role))
              }
              disabled={saving}
              className="flex-1 md:flex-none"
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="flex-1 md:flex-none">
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: Identity Card */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="overflow-hidden border-t-4 border-t-primary shadow-sm">
              <CardHeader className="text-center pb-0">
                <div className="mx-auto mb-4 relative group cursor-pointer">
                   <Avatar className="h-32 w-32 border-4 border-background shadow-lg transition-transform group-hover:scale-105">
                    <AvatarImage src={profilePictureUrl || undefined} className="object-cover" />
                    <AvatarFallback className="text-4xl bg-primary/10 text-primary font-bold">
                      {name ? name.charAt(0).toUpperCase() : "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <CardTitle className="text-xl font-bold">{name}</CardTitle>
                <CardDescription className="text-sm truncate px-4">{userData?.email}</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs uppercase text-muted-foreground font-bold tracking-wider">Full Name</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-9 bg-muted/30"
                      placeholder="Your Full Name"
                    />
                  </div>
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs uppercase text-muted-foreground font-bold tracking-wider">Email</Label>
                  <Input
                    id="email"
                    value={userData?.email || ""}
                    disabled
                    className="bg-muted/50 text-muted-foreground cursor-not-allowed"
                  />
                </div>
                {userData?.role === "student" && (
                  <div className="pt-2">
                    <div className="bg-secondary/30 border border-secondary rounded-lg p-3 text-center">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Role</p>
                      <p className="font-semibold text-primary">Student</p>
                    </div>
                  </div>
                )}
                 {userData?.role === "owner" && (
                  <div className="pt-2">
                    <div className="bg-secondary/30 border border-secondary rounded-lg p-3 text-center">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Role</p>
                      <p className="font-semibold text-primary">Property Owner</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: Details & Preferences */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Student Profile Details */}
            {userData?.role === "student" && (
              <>
                <Card className="shadow-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <GraduationCap className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">Academic & Personal</CardTitle>
                    </div>
                    <CardDescription>Tell us about your background</CardDescription>
                  </CardHeader>
                  <Separator className="mb-6" />
                  <CardContent className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="university">University</Label>
                        <Input
                          id="university"
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder="e.g. Binus University"
                          className="bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="major">Major</Label>
                        <Input
                          id="major"
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          placeholder="e.g. Computer Science"
                          className="bg-background"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hometown">Hometown</Label>
                      <Input
                        id="hometown"
                        value={hometown}
                        onChange={(e) => setHometown(e.target.value)}
                        placeholder="e.g. Jakarta, Indonesia"
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Share a bit about your hobbies, personality, and what you're like as a roommate..."
                        rows={4}
                        className="resize-none bg-background"
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Housing Preferences */}
                  <Card className="h-full shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Home className="h-5 w-5 text-primary" />
                        </div>
                        <CardTitle className="text-lg">Housing</CardTitle>
                      </div>
                      <CardDescription>What you are looking for</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="maxBudget">Max Budget (Monthly)</Label>
                        <div className="relative">
                           <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-medium">IDR</span>
                           <Input
                            id="maxBudget"
                            type="number"
                            value={maxBudget}
                            onChange={(e) => setMaxBudget(Number(e.target.value))}
                            placeholder="0"
                            className="pl-10 bg-background"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="leaseDuration">Duration (Months)</Label>
                        <Input
                          id="leaseDuration"
                          type="number"
                          value={leaseDuration}
                          onChange={(e) => setLeaseDuration(Number(e.target.value))}
                          placeholder="e.g. 12"
                          className="bg-background"
                        />
                      </div>
                       <div className="space-y-2">
                        <Label htmlFor="roomType">Preferred Room</Label>
                        <Select value={roomType} onValueChange={setRoomType}>
                          <SelectTrigger id="roomType" className="bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Private">Private Room</SelectItem>
                            <SelectItem value="Shared">Shared Room</SelectItem>
                            <SelectItem value="Studio">Studio Unit</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Lifestyle Preferences */}
                  <Card className="h-full shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Sparkles className="h-5 w-5 text-primary" />
                        </div>
                        <CardTitle className="text-lg">Lifestyle</CardTitle>
                      </div>
                      <CardDescription>Your living habits</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <div className="space-y-2">
                        <Label htmlFor="smoking">Smoking</Label>
                        <Select value={smoking} onValueChange={setSmoking}>
                          <SelectTrigger id="smoking" className="bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="No">No</SelectItem>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="Occasionally">Occasionally</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pets">Pets</Label>
                        <Select value={pets} onValueChange={setPets}>
                          <SelectTrigger id="pets" className="bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="No">No</SelectItem>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="Open to it">Open to it</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                       <div className="space-y-2">
                        <Label htmlFor="quietHours">Quiet Hours</Label>
                        <Input
                          id="quietHours"
                          value={quietHours}
                          onChange={(e) => setQuietHours(e.target.value)}
                          placeholder="e.g. 10 PM - 8 AM"
                          className="bg-background"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {/* Owner Profile Details */}
            {userData?.role === "owner" && (
              <Card className="shadow-sm">
                <CardHeader className="pb-4">
                   <div className="flex items-center gap-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">Business Details</CardTitle>
                    </div>
                  <CardDescription>Your property management information</CardDescription>
                </CardHeader>
                <Separator className="mb-6" />
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your company name"
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactNumber">Contact Number</Label>
                    <Input
                      id="contactNumber"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="Your contact number"
                      className="bg-background"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;