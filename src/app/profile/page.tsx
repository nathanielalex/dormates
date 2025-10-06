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
import { Camera, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { OwnerData, StudentData, UserAccount } from "@/types/user";

const ProfilePage: NextPage = () => {
  const { user: authUser } = useAuth();
  const router = useRouter();
  const [userData, setUserData] = useState<UserAccount | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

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
    const fetchUserData = async () => {
      if (authUser) {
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
          } else if (data.role === "owner") {
            const ownerData = data as OwnerData;
            setCompanyName(ownerData.companyName || "");
            setContactNumber(ownerData.contactNumber || "");
          }
        }
        setLoading(false);
      }
    };

    fetchUserData();
  }, [authUser]);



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
      router.push("/user/dashboard");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-muted/40 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-muted/40 min-h-screen">
      <Navigation />
      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-4xl">
        <div className="space-y-6">
        
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Your personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={userData?.email || ""}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>

              {userData?.role === "student" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="university">University</Label>
                      <Input
                        id="university"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="Your university"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="major">Major</Label>
                      <Input
                        id="major"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        placeholder="Your major"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hometown">Hometown</Label>
                    <Input
                      id="hometown"
                      value={hometown}
                      onChange={(e) => setHometown(e.target.value)}
                      placeholder="Where you're from"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about yourself..."
                      rows={4}
                    />
                  </div>
                </>
              )}

              {userData?.role === "owner" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your company name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactNumber">Contact Number</Label>
                    <Input
                      id="contactNumber"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="Your contact number"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Housing Preferences - Only for Students */}
          {userData?.role === "student" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Housing Preferences</CardTitle>
                  <CardDescription>Your ideal living situation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxBudget">Max Budget ($/month)</Label>
                      <Input
                        id="maxBudget"
                        type="number"
                        value={maxBudget}
                        onChange={(e) => setMaxBudget(Number(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="leaseDuration">Lease Duration (months)</Label>
                      <Input
                        id="leaseDuration"
                        type="number"
                        value={leaseDuration}
                        onChange={(e) => setLeaseDuration(Number(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="roomType">Room Type</Label>
                    <Select value={roomType} onValueChange={setRoomType}>
                      <SelectTrigger id="roomType">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Private">Private</SelectItem>
                        <SelectItem value="Shared">Shared</SelectItem>
                        <SelectItem value="Studio">Studio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Lifestyle Preferences</CardTitle>
                  <CardDescription>Your living habits and preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="smoking">Smoking</Label>
                      <Select value={smoking} onValueChange={setSmoking}>
                        <SelectTrigger id="smoking">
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
                        <SelectTrigger id="pets">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="No">No</SelectItem>
                          <SelectItem value="Yes">Yes</SelectItem>
                          <SelectItem value="Open to it">Open to it</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quietHours">Quiet Hours</Label>
                    <Input
                      id="quietHours"
                      value={quietHours}
                      onChange={(e) => setQuietHours(e.target.value)}
                      placeholder="e.g., 10 PM - 8 AM"
                    />
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end">
            <Button
              variant="outline"
              onClick={() => router.push("/user/dashboard")}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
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
      </main>
    </div>
  );
};

export default ProfilePage;
