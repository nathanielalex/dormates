"use client";

import { useState } from "react";
import { Bell, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { formatPendingBadge } from "@/lib/ownerDashboard";
import { Button } from "../ui/button";

interface DashboardHeaderProps {
  pendingCount?: number;
  onNotificationClick?: () => void;
}

export function DashboardHeader({
  pendingCount = 0,
  onNotificationClick,
}: DashboardHeaderProps) {
  const { signOut } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const badgeText = formatPendingBadge(pendingCount);
  const notificationLabel =
    pendingCount > 0
      ? `${pendingCount} pending ${pendingCount === 1 ? "application" : "applications"}`
      : "No pending applications";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut();
      router.push("/owner/login");
    } catch (error) {
      console.error("Failed to sign out:", error);
      toast.error("Failed to sign out. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="border-b bg-card sticky top-0 z-50">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xl font-bold italic text-primary hover:opacity-80 transition-opacity"
            >
              Dormates.
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNotificationClick}
              aria-label={notificationLabel}
              title={notificationLabel}
              className="relative p-2 rounded-lg hover:bg-accent transition-colors"
            >
              <Bell className="h-5 w-5" />
              {badgeText !== null && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                  {badgeText}
                </span>
              )}
            </button>

            <Link
              href="/profile"
              aria-label="Profile"
              title="Profile"
              className="p-2 rounded-lg hover:bg-accent transition-colors"
            >
              <User className="h-5 w-5" />
            </Link>

            <Button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="bg-primary hover:bg-primary/90"
            >
              {isLoggingOut ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
