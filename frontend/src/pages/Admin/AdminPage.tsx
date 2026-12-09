import { Shield } from 'lucide-react';
import PagePlaceholder from '../../components/PagePlaceholder';

export default function AdminPage() {
  return (
    <PagePlaceholder
      title="Admin Console"
      description="Administrative view for monitoring learner progress, module engagement, and portal-level cybersecurity awareness metrics."
      branch="feat/dashboard-admin"
      icon={<Shield className="h-6 w-6" />}
      accentClassName="bg-amber-100 text-amber-700"
    />
  );
}
