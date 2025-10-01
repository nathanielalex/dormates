import { OwnerDashboard } from '@/components/owner-dashboard/OwnerDashboard';
import { Button } from "@/components/ui/button";
import { Menu, Search, Send, ArrowLeft } from "lucide-react";
import Link from 'next/link';

export default function OwnerDashboardPage() {
  return (
    <div className="bg-background text-foreground flex flex-col h-screen">
      {/* Header */}
      {/* <header className="bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <nav className="hidden items-center space-x-4 md:flex">
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90">
                Logout
              </Button>
            </Link>
          </nav>
        </div>
      </header> */}

      <main className="flex-1">
        <OwnerDashboard />
      </main>
    </div>
  );
}