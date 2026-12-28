// src/components/owner-dashboard/DashboardStats.tsx
import { Home, FileText, Clock } from 'lucide-react';
import { OwnerDashboardStats } from '@/lib/ownerDashboard';

interface DashboardStatsProps {
  stats: OwnerDashboardStats;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const statCards = [
    {
      title: 'Total Listings',
      value: stats.totalListings,
      icon: Home,
      description: 'All rental properties',
      color: 'text-blue-600'
    },
    {
      title: 'Active Listings',
      value: stats.activeListings,
      icon: Home,
      description: 'Currently available',
      color: 'text-green-600'
    },
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: FileText,
      description: 'All-time applications',
      color: 'text-purple-600'
    },
    {
      title: 'Pending Review',
      value: stats.pendingApplications,
      icon: Clock,
      description: 'Needs attention',
      color: 'text-orange-600'
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {statCards.map((card, index) => (
        <div key={index} className="bg-card rounded-lg border p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
              <p className="text-2xl font-bold mt-1">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </div>
            <div className={`p-2 rounded-lg bg-accent ${card.color}`}>
              <card.icon className="h-4 w-4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}