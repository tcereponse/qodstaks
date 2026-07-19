import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard-shell';
import { LiveConversations } from '@/components/live-conversations';
import { StatsCards } from '@/components/stats-cards';

export default async function DashboardPage() {
  const session = await auth();
  if (!session) {
    redirect('/login');
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage live support conversations
          </p>
        </div>
        <StatsCards />
        <LiveConversations />
      </div>
    </DashboardShell>
  );
}