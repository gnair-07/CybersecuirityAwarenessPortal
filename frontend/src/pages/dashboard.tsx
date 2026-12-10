
import StatCard from "../../components/startcard";
import { ShieldCheck } from "lucide-react";

function Dashboard() {
  return (
    <div className="space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-bold">Welcome Back, Learner! 👋</h1>
        <p className="mt-2 text-gray-400">
          Continue your journey towards becoming cyber smart.
        </p>
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-slate-900 p-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-cyan-400" size={30} />
          <h2 className="text-xl font-bold">Cyber Tip of the Day</h2>
        </div>
        <p className="mt-3 text-gray-300">
          Never click suspicious links or share your passwords with anyone.
          Always verify the sender before opening an email.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Courses Completed" value="4" description="Great progress!" icon="📚" />
        <StatCard title="Learning Progress" value="75%" description="Keep going!" icon="📈" />
        <StatCard title="Total XP" value="450" description="Earn more points!" icon="🏆" />
        <StatCard title="Day Streak" value="7 Days" description="Stay consistent!" icon="🔥" />
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
        <h2 className="text-xl font-bold">Learning Progress</h2>
        <div className="mt-4 h-3 rounded-full bg-slate-700">
          <div className="h-3 w-3/4 rounded-full bg-cyan-400"></div>
        </div>
        <p className="mt-2 text-sm text-gray-400">75% completed</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">Recent Activity</h2>
          <p className="mt-4 text-gray-300">✓ Completed Password Security</p>
          <p className="mt-3 text-gray-300">✓ Earned 50 XP points</p>
          <p className="mt-3 text-gray-300">✓ Completed Phishing Quiz</p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">Your Goal 🎯</h2>
          <p className="mt-4 text-gray-300">
            Complete all cybersecurity modules and become a Cyber Champion!
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

