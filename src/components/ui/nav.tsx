"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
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
  LogOut,
  User,
  Search,
  LayoutGrid as LayoutGridIcon,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { motion, AnimatePresence, Variants } from "framer-motion"

const menuVariants: Variants = {
  closed: {
    opacity: 0,
    y: "-100%",
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
      staggerChildren: 0.05,
      staggerDirection: -1
    }
  },
  open: {
    opacity: 1,
    y: "0%",
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}

const linkVariants: Variants = {
  closed: { opacity: 0, y: 30 },
  open: { opacity: 1, y: 0 }
}

interface NavigationProps {
  showSearch?: boolean
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
}

export default function Navigation({
  showSearch = false,
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
}: NavigationProps) {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isMobileMenuOpen])

  const handleLogout = async () => {
    await signOut()
    setIsMobileMenuOpen(false)
    router.push("/login")
  }

  const dashboardPath = user
    ? user.role === "owner"
      ? "/owner/dashboard"
      : "/user/dashboard"
    : "/"

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/#features", label: "Features" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/housing/search", label: "Find Housing" },
  ]

  return (
    <div className="relative z-[1002]">
      {/* Updated z-index to 1002 to stay above Leaflet map controls (z-1000) */}
      <header className={`fixed top-0 w-full z-[1002] transition-all duration-300 ${isMobileMenuOpen ? 'bg-transparent' : 'bg-background/80 backdrop-blur-md border-b'}`}>
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-6">
          
          {/* Brand Logo */}
          <Link
            href={dashboardPath}
            className={`text-xl md:text-2xl italic font-bold transition-colors z-50 relative ${isMobileMenuOpen ? 'text-foreground' : 'text-primary'}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Dormates.
          </Link>

          {/* Desktop Search Bar */}
          {showSearch && (
            <div className={`hidden md:flex flex-1 max-w-xl items-center relative transition-opacity ${isMobileMenuOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                {...(searchValue !== undefined ? { value: searchValue } : {})}
                className="pl-10 h-10 text-sm shadow-none border-muted bg-muted/20 focus:bg-background focus:border-primary/50 rounded-full transition-all"
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
            </div>
          )}

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {!user && navLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </Link>
            ))}

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="cursor-pointer h-9 w-9 border-2 border-transparent hover:border-primary/20 transition-all ring-offset-background">
                    <AvatarImage
                      src={user.profilePictureUrl || undefined}
                      alt={user.name || "User"}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 p-2 z-[9999]" align="end">
                  <DropdownMenuLabel>
                    <div className="font-semibold truncate">
                      {user.name || "My Account"}
                    </div>
                    <div className="text-xs text-muted-foreground font-normal truncate">
                      {user.email}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href={dashboardPath}>
                      <LayoutGridIcon className="mr-2 h-4 w-4" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" /> Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-500 cursor-pointer focus:text-red-500 focus:bg-red-50"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-3">
                <Button variant="ghost" asChild className="text-sm font-semibold">
                  <Link href="/login">Log In</Link>
                </Button>
                <Button asChild className="text-sm rounded-full px-6 font-semibold shadow-md hover:shadow-lg transition-all">
                  <Link href="/register">Sign Up</Link>
                </Button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Toggle Button */}
          <button
            className="flex md:hidden flex-col justify-center items-center w-10 h-10 space-y-1.5 z-50 focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <motion.span
              animate={isMobileMenuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
              className="block w-6 h-0.5 bg-foreground rounded-full origin-center"
            ></motion.span>
            <motion.span
              animate={isMobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
              className="block w-6 h-0.5 bg-foreground rounded-full"
            ></motion.span>
            <motion.span
              animate={isMobileMenuOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
              className="block w-6 h-0.5 bg-foreground rounded-full origin-center"
            ></motion.span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-menu"
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
            className="fixed inset-0 z-40 bg-background flex flex-col justify-center items-center overflow-y-auto"
          >
            <div className="w-full max-w-md px-8 py-20 flex flex-col gap-6 text-center">
              
              {/* User Info Block on Mobile */}
              {user && (
                <motion.div variants={linkVariants} className="flex flex-col items-center gap-3 mb-6">
                   <div className="p-1 rounded-full border-2 border-primary/20">
                    <Avatar className="h-24 w-24">
                      <AvatarImage
                        src={user.profilePictureUrl || undefined}
                        alt={user.name || "User"}
                        className="object-cover"
                      />
                      <AvatarFallback className="text-3xl bg-muted">
                        {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                      </AvatarFallback>
                    </Avatar>
                   </div>
                  <div>
                    <p className="text-xl font-bold tracking-tight">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </motion.div>
              )}

              <nav className="flex flex-col gap-6">
                {[
                  { href: "/", label: "Home" },
                  { href: "/housing/search", label: "Find Housing" },
                  ...(user ? [
                    { href: dashboardPath, label: "Dashboard" },
                    { href: "/chat", label: "Messages" },
                    { href: "/profile", label: "Profile" }
                  ] : [])
                ].map((link) => (
                  <motion.div key={link.href} variants={linkVariants}>
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-3xl md:text-4xl font-bold hover:text-primary transition-colors block"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                {user ? (
                   <motion.div variants={linkVariants}>
                    <button
                      onClick={handleLogout}
                      className="text-xl font-medium text-destructive hover:text-destructive/80 transition-colors mt-4"
                    >
                      Log Out
                    </button>
                  </motion.div>
                ) : (
                  <motion.div variants={linkVariants} className="flex flex-col gap-4 mt-8 w-full">
                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" size="lg" className="w-full text-lg h-14 rounded-full border-2">
                        Log In
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button size="lg" className="w-full text-lg h-14 rounded-full shadow-lg">
                        Sign Up Free
                      </Button>
                    </Link>
                  </motion.div>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}