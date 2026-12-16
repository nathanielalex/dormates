import { AuthGuard } from "@/components/AuthGuard";
import { OwnerDashboard } from "@/components/owner-dashboard/OwnerDashboard";

export default function OwnerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["owner"]} loadingMessage="Loading dashboard...">
      <div className="bg-background text-foreground flex flex-col h-screen">
        <main className="flex-1">
          <OwnerDashboard />
        </main>
      </div>
    </AuthGuard>
  );
}
