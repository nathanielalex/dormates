// app/dashboard/page.tsx
"use client";

import { NextPage } from "next";
import Link from "next/link";
import Image from "next/image";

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
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  Users,
  Search,
  Settings,
  LogOut,
  User,
  LayoutGrid,
  UserIcon,
} from "lucide-react";

// --- MOCK DATA ---
const user = {
  name: "Nathaniel",
  avatarUrl: "/placeholder-my-avatar.jpg", // A placeholder for the user's avatar
  profileCompletion: 75,
};

const recentMatches = [
  { id: 1, name: "Emily", avatarUrl: "/placeholder-avatar-5.jpg" },
  { id: 2, name: "David", avatarUrl: "/placeholder-avatar-4.jpg" },
  { id: 3, name: "Jessica", avatarUrl: "/placeholder-avatar-3.jpg" },
  { id: 4, name: "Mike", avatarUrl: "/placeholder-avatar-2.jpg" },
];

const savedListings = [
  {
    id: 1,
    title: "Modern Downtown Loft",
    price: 1200,
    imageUrl: "/placeholder-1.jpg",
  },
  {
    id: 3,
    title: "Spacious 3-Bedroom Flat",
    price: 950,
    imageUrl: "/placeholder-3.jpg",
  },
];

const recentMessages = [
  {
    id: 101,
    name: "Emily",
    text: "For sure! Are you free sometime this week?",
    avatarUrl: "/placeholder-avatar-5.jpg",
  },
  {
    id: 102,
    name: "Sarah (Landlord)",
    text: "Yes, the viewing is confirmed for Friday at 3 PM.",
    avatarUrl: "https://i.pravatar.cc/150?img=25",
  },
];
// --- END MOCK DATA ---

const UserDashboardPage: NextPage = () => {
  return (
    <div className="bg-muted/40 min-h-screen">
      {/* Header with Logged-in State */}
      <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-primary">
            Dormate
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer h-9 w-9">
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <LayoutGrid className="mr-2 h-4 w-4" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-500">
                  <LogOut className="mr-2 h-4 w-4" /> Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="space-y-4 mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {user.name}!</h1>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s new for you at Dormate.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions Card */}
            <Card>
              <CardHeader>
                <CardTitle>Get Started</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link href="/housing/search" className="block w-full">
                  <Button size="lg" className="h-16 text-lg w-full">
                    <Search className="mr-2 h-6 w-6" /> Find a Place
                  </Button>
                </Link>
                <Button size="lg" variant="secondary" className="h-16 text-lg">
                  <UserIcon className="mr-2 h-6 w-6" /> Update Profile
                </Button>
              </CardContent>
            </Card>

            {/* Recent Messages Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle>Recent Messages</CardTitle>
                  <CardDescription>
                    You have {recentMessages.length} unread messages.
                  </CardDescription>
                </div>
                <Button variant="outline" asChild>
                  <Link href="/chat">View All</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentMessages.map((msg) => (
                    <div key={msg.id} className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={msg.avatarUrl} />
                        <AvatarFallback>{msg.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold">{msg.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {msg.text}
                        </p>
                      </div>
                      <Button variant="secondary" size="sm">
                        Reply
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* My Matches Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle>New Matches</CardTitle>
                  <CardDescription>
                    Start a conversation with your latest matches.
                  </CardDescription>
                </div>
                <Button variant="outline" asChild>
                  <Link href="/chat">View All</Link>
                </Button>
              </CardHeader>
              <CardContent className="flex gap-4 overflow-x-auto pb-4">
                {recentMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex flex-col items-center gap-2 flex-shrink-0 text-center cursor-pointer"
                  >
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={match.avatarUrl} />
                      <AvatarFallback>{match.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium">{match.name}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Completion Card */}
            {/* <Card>
              <CardHeader>
                <CardTitle>Complete Your Profile</CardTitle>
                <CardDescription>
                  A complete profile attracts better matches.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">
                    Profile Completion
                  </p>
                  <p className="text-sm font-bold text-primary">
                    {user.profileCompletion}%
                  </p>
                </div>
                <Progress value={user.profileCompletion} />
                <Button className="w-full mt-4">Continue Profile</Button>
              </CardContent>
            </Card> */}

            {/* Saved Listings Card */}
            <Card>
              <CardHeader>
                <CardTitle>Saved Listings</CardTitle>
                <CardDescription>The places you&apos;ve saved.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {savedListings.map((listing) => (
                  <div key={listing.id} className="flex items-center gap-4">
                    <Image
                      src={listing.imageUrl}
                      alt={listing.title}
                      width={80}
                      height={80}
                      className="rounded-md object-cover"
                    />
                    <div>
                      <p className="font-semibold">{listing.title}</p>
                      <p className="text-sm text-muted-foreground">
                        ${listing.price}/month
                      </p>
                    </div>
                  </div>
                ))}
                <Link href="/user/application">
                  <Button variant="outline" className="w-full">
                    View All Saved
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Tenants</CardTitle>
                <CardDescription>The places you&apos;ve saved.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {savedListings.map((listing) => (
                  <div key={listing.id} className="flex items-center gap-4">
                    <Image
                      src={listing.imageUrl}
                      alt={listing.title}
                      width={80}
                      height={80}
                      className="rounded-md object-cover"
                    />
                    <div>
                      <p className="font-semibold">{listing.title}</p>
                      <p className="text-sm text-muted-foreground">
                        ${listing.price}/month
                      </p>
                    </div>
                  </div>
                ))}
                <Link href="/user/application">
                  <Button variant="outline" className="w-full">
                    View All Saved
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboardPage;
