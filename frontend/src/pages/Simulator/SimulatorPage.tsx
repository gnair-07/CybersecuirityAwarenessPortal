import { ShieldAlert } from 'lucide-react';
import PagePlaceholder from '../../components/PagePlaceholder';

export default function SimulatorPage() {
  return (
    <PagePlaceholder
      title="Threat Simulator"
      description="Practice identifying phishing emails and social-engineering attempts in a safe, guided environment with immediate feedback."
      branch="feat/threat-simulator"
      icon={<ShieldAlert className="h-6 w-6" />}
      accentClassName="bg-red-100 text-threat"
    />
  );
}
