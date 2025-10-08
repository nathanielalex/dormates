// components/ui/Navigation.tsx (or wherever your file is located)
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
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

  // NEW: Determine the correct dashboard path based on the user's role.
  // Default to the homepage if the user is not logged in.
  const dashboardPath = user
    ? user.role === "owner"
      ? "/owner/dashboard"
      : "/user/dashboard"
    : "/"

  return (
    <div className="z-100">
      <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-6">
          {/* UPDATED: The main logo now links to the correct dashboard or homepage */}
          <Link href={dashboardPath} className="text-2xl italic font-bold text-primary whitespace-nowrap">
            Dormates.
          </Link>

          {/* Search Bar */}
          {showSearch && (
            <div className="hidden md:flex flex-1 max-w-2xl items-center relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-primary" />
              <Input
                placeholder={searchPlaceholder}
                className="pl-14 h-12 text-base shadow-sm border-2 border-muted hover:border-primary/50 focus:border-primary transition-colors"
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
            </div>
          )}

          {/* Conditionally render based on user authentication state */}
          {user ? (
            // --- AUTHENTICATED VIEW ---
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer h-9 w-9">
                  <AvatarImage src={user.profilePictureUrl || undefined} alt={user.name || "User profile picture"} />
                  <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : "U"}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>
                  <div className="font-semibold">{user.name || "My Account"}</div>
                  <div className="text-xs text-muted-foreground font-normal">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {/* UPDATED: Dropdown item now uses the dynamic dashboardPath */}
                <DropdownMenuItem asChild>
                  <Link href={dashboardPath} className="cursor-pointer">
                    <LayoutGridIcon className="mr-2 h-4 w-4" /> Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" /> Profile
                  </Link>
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