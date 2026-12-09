import { LayoutDashboard } from 'lucide-react';
import PagePlaceholder from '../../components/PagePlaceholder';

export default function DashboardPage() {
  return (
    <PagePlaceholder
      title="Dashboard"
      description="Personalized overview of learning progress, cyber hygiene score, streaks, badges, and recent quiz activity."
      branch="feat/dashboard-admin"
      icon={<LayoutDashboard className="h-6 w-6" />}
      accentClassName="bg-brand-navy/10 text-brand-navy"
    />
  );
}
