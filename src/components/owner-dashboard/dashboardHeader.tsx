// src/components/owner-dashboard/DashboardHeader.tsx
import { Bell, User } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';

export function DashboardHeader() {
  return (
    <header className="border-b bg-card sticky top-0 z-50">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">
                H
              </span>
            </div>
            <div>
              <h1 className="text-xl font-semibold">Housing Owner Portal</h1>
              <p className="text-sm text-muted-foreground">
                Manage your rental properties
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-accent transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>

            <button className="p-2 rounded-lg hover:bg-accent transition-colors">
              <User className="h-5 w-5" />
            </button>
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90">Logout</Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}