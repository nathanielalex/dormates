// components/ui/Navigation.tsx (or wherever your file is located)
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button" // Import Button for the logged-out state
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Settings,
  LogOut,
  User,
  Search,
  LayoutGrid as LayoutGridIcon,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"

interface NavigationProps {
  showSearch?: boolean
  searchPlaceholder?: string
  onSearchChange?: (value: string) => void
}

export default function Navigation({
  showSearch = false,
  searchPlaceholder = "Search...",
  onSearchChange,
}: NavigationProps) {
  const { user, signOut } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut()
    router.push("/login")
  }

  return (
    <div className="z-100">
      <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-6">
          <Link href="/dashboard" className="text-2xl italic font-bold text-primary whitespace-nowrap">
            Dormates.
          </Link>

          {/* Search Bar - Only shows when showSearch is true */}
          {showSearch && (
            <div className="hidden md:flex flex-1 max-w-lg items-center relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                className="pl-10"
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
            </div>
          )}

          {/* UPDATED: Conditionally render based on user authentication state */}
          {user ? (
            // --- AUTHENTICATED VIEW ---
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer h-9 w-9">
                  {/* UPDATED: Use profilePictureUrl from your Firestore document */}
                  <AvatarImage src={user.profilePictureUrl || undefined} alt={user.name || "User profile picture"} />
                  {/* UPDATED: Use name from Firestore for the fallback */}
                  <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : "U"}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                {/* UPDATED: Personalized label with user's name and email */}
                <DropdownMenuLabel>
                  <div className="font-semibold">{user.name || "My Account"}</div>
                  <div className="text-xs text-muted-foreground font-normal">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                  <LayoutGridIcon className="mr-2 h-4 w-4" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/profile/edit")}>
                  <User className="mr-2 h-4 w-4" /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <Settings className="mr-2 h-4 w-4" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-500 cursor-pointer" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" /> Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            // --- UNAUTHENTICATED VIEW ---
            <div className="flex items-center gap-2">
              <Button variant="ghost" asChild>
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>
      </header>
    </div>
  )
}