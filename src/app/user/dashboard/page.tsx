// app/dashboard/page.tsx
"use client"

import { NextPage } from "next"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

// Context & Hooks
import { useAuth } from "@/context/AuthContext" // Assuming AppUser is exported from AuthContext

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Search, UserIcon } from "lucide-react"
import Navigation from "@/components/ui/nav"

// --- MOCK DATA (for other sections) ---
const recentMatches = [
  { id: 1, name: "Emily", avatarUrl: "/placeholder-avatar-5.jpg" },
  { id: 2, name: "David", avatarUrl: "/placeholder-avatar-4.jpg" },
]

const savedListings = [
  { id: 1, title: "Modern Downtown Loft", price: 1200, imageUrl: "/placeholder-1.jpg" },
]

const recentMessages = [
  {
    id: 101,
    name: "Emily",
    text: "For sure! Are you free sometime this week?",
    avatarUrl: "/placeholder-avatar-5.jpg",
  },
]
// --- END MOCK DATA ---

const UserDashboardPage: NextPage = () => {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login") // Redirect unauthenticated users
      } else if (user.role === "owner") {
        router.push("/dashboard/owner") // Redirect owners to their specific dashboard
      }
      // Students will continue to render this page
    }
  }, [user, loading, router])

  // Show a loading screen while user data is being fetched or if the user is an owner being redirected
  if (loading || !user || user.role === "owner") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  // Ensure user.name and user.profilePictureUrl are available for display
  const userName = user.name || user.email?.split("@")[0] || "User" // Fallback name
  const userProfilePicture = user.profilePictureUrl || "/placeholder-avatar.jpg" // Fallback avatar
  const profileCompletion = (user as any).profileCompletion || 0; // Assuming profileCompletion is on the user object, default to 0

  return (
    <div className="bg-muted/40 min-h-screen">
      {/* Navigation component should also use `useAuth` to display the user's avatar */}
      <Navigation />

      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="space-y-4 mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s new for you at Dormate.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column (Student Specific) */}
          <div className="lg:col-span-2 space-y-6">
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
                {/* Link to a profile update page */}
                <Link href="/profile/edit" className="block w-full">
                    <Button size="lg" variant="secondary" className="h-16 text-lg w-full">
                        <UserIcon className="mr-2 h-6 w-6" /> Update Profile
                    </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle>Recent Messages</CardTitle>
                  <CardDescription>You have {recentMessages.length} unread messages.</CardDescription>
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
                        <p className="text-sm text-muted-foreground truncate">{msg.text}</p>
                      </div>
                      <Button variant="secondary" size="sm">
                        Reply
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle>New Matches</CardTitle>
                  <CardDescription>Start a conversation with your latest matches.</CardDescription>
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

          {/* Right Column (Student Specific) */}
          <div className="lg:col-span-1 space-y-6">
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
                      <p className="text-sm text-muted-foreground">${listing.price}/month</p>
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

            {/* The "My Tenants" card is removed from the student dashboard as it's owner-specific */}
          </div>
        </div>
      </main>
    </div>
  )
}

export default UserDashboardPage