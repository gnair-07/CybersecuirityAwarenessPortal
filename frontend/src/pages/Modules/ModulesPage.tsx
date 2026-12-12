import { BookOpen } from 'lucide-react';
import PagePlaceholder from '../../components/PagePlaceholder';

export default function ModulesPage() {
  return (
    <PagePlaceholder
      title="Learning Modules"
      description="Browse and complete cybersecurity learning modules covering phishing, passwords, malware, social engineering, and two-factor authentication."
      branch="feat/learning-modules"
      icon={<BookOpen className="h-6 w-6" />}
      accentClassName="bg-emerald-100 text-emerald-700"
    />
  );
}
