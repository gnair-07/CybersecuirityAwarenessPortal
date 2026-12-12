import { GraduationCap } from 'lucide-react';
import PagePlaceholder from '../../components/PagePlaceholder';

export default function QuizzesPage() {
  return (
    <PagePlaceholder
      title="Quizzes"
      description="Test your knowledge with module-based quizzes, review explanations, and track your quiz attempts over time."
      branch="feat/quiz-backend-api"
      icon={<GraduationCap className="h-6 w-6" />}
      accentClassName="bg-sky-100 text-sky-700"
    />
  );
}
