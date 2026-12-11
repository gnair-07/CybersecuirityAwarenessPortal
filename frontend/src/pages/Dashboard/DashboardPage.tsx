import { BookOpen, Flame, Lightbulb, ShieldCheck, Target, TrendingUp, Trophy } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Welcome back, Learner!"
        description="Continue your journey towards becoming cyber smart."
      />

      <div className="rounded-xl border border-cyan-500/30 bg-slate-900/70 p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 ring-1 ring-cyan-500/20">
            <Lightbulb className="size-5 text-cyan-400" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-white">Cyber Tip of the Day</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Never click suspicious links or share your passwords with anyone. Always verify the
          sender before opening an email.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BookOpen} label="Courses Completed" value="4" hint="Great progress!" accent="cyan" />
        <StatCard icon={TrendingUp} label="Learning Progress" value="75%" hint="Keep going!" accent="emerald" />
        <StatCard icon={Trophy} label="Total XP" value="450" hint="Earn more points!" accent="amber" />
        <StatCard icon={Flame} label="Day Streak" value="7 Days" hint="Stay consistent!" accent="orange" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">Learning Progress</h2>
          <span className="text-sm font-medium text-cyan-300">75%</span>
        </div>
        <div className="mt-4 h-3 rounded-full bg-slate-800">
          <div className="h-3 w-3/4 rounded-full bg-cyan-400" />
        </div>
        <p className="mt-2 text-sm text-slate-400">75% completed</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-400" aria-hidden="true" />
              <span>Completed Password Security</span>
            </li>
            <li className="flex items-center gap-2">
              <Trophy className="size-4 text-amber-400" aria-hidden="true" />
              <span>Earned 50 XP points</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-400" aria-hidden="true" />
              <span>Completed Phishing Quiz</span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 ring-1 ring-cyan-500/20">
              <Target className="size-5 text-cyan-400" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-white">Your Goal</h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Complete all cybersecurity modules and become a Cyber Champion!
          </p>
        </div>
      </div>
    </div>
  );
}
