
import { useState } from "react";
import { Trophy, Flame, Star, Zap, Award } from "lucide-react";

function Gamification() {
  const [xp, setXp] = useState(450);
  const [completed, setCompleted] = useState(false);

  const badges = [
    { name: "First Step", icon: "🌟", detail: "Complete your first lesson" },
    { name: "Phishing Expert", icon: "🎣", detail: "Identify phishing emails" },
    { name: "Password Pro", icon: "🔐", detail: "Create strong passwords" },
    { name: "Cyber Champion", icon: "🏆", detail: "Complete all modules" },
  ];

  const leaderboard = [
    { name: "Aarav", points: 950 },
    { name: "Priya", points: 850 },
    { name: "Rahul", points: 720 },
    { name: "You", points: xp },
  ];

  return (
    <div className="space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-bold">Gamification 🏆</h1>
        <p className="mt-2 text-gray-400">
          Learn cybersecurity, earn rewards and become a champion!
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl bg-slate-900 p-6">
          <Zap className="text-yellow-400" size={30} />
          <p className="mt-3 text-gray-400">Total XP</p>
          <h2 className="mt-2 text-3xl font-bold">{xp}</h2>
        </div>

        <div className="rounded-xl bg-slate-900 p-6">
          <Flame className="text-orange-400" size={30} />
          <p className="mt-3 text-gray-400">Daily Streak</p>
          <h2 className="mt-2 text-3xl font-bold">7 Days</h2>
        </div>

        <div className="rounded-xl bg-slate-900 p-6">
          <Award className="text-cyan-400" size={30} />
          <p className="mt-3 text-gray-400">Badges Earned</p>
          <h2 className="mt-2 text-3xl font-bold">4</h2>
        </div>
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-slate-900 p-6">
        <h2 className="text-xl font-bold">Daily Cyber Challenge</h2>
        <p className="mt-3 text-gray-400">
          Complete today's challenge and earn 50 XP points!
        </p>

        <button
          onClick={() => {
            if (!completed) {
              setXp(xp + 50);
              setCompleted(true);
            }
          }}
          disabled={completed}
          className="mt-5 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-white"
        >
          {completed ? "Challenge Completed ✓" : "Complete Challenge (+50 XP)"}
        </button>
      </div>

      <div className="rounded-xl bg-slate-900 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Star className="text-yellow-400" /> Achievement Badges
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((badge) => (
            <div key={badge.name} className="rounded-xl border border-slate-700 p-5 text-center">
              <p className="text-4xl">{badge.icon}</p>
              <h3 className="mt-3 font-bold">{badge.name}</h3>
              <p className="mt-2 text-sm text-gray-400">{badge.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-slate-900 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Trophy className="text-yellow-400" /> Leaderboard
        </h2>

        <div className="mt-5 space-y-3">
          {leaderboard
            .sort((a, b) => b.points - a.points)
            .map((player, index) => (
              <div key={player.name} className="flex items-center justify-between rounded-lg bg-slate-800 p-4">
                <span>{index + 1}. {player.name}</span>
                <span className="font-bold text-cyan-400">{player.points} XP</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default Gamification;
