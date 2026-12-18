import { useEffect, useState } from "react";
import { getCertificates, getDashboard } from "../../lib/api";

export default function AchievementGrid() {
  const [stats, setStats] = useState({
    startedCount: 0,
    stepsStartedCount: 0,
    completedCount: 0,
    certificatesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getDashboard().catch(() => null),
      getCertificates().catch(() => []),
    ])
      .then(([dash, certs]) => {
        if (cancelled) return;
        const projects = Array.isArray(dash?.projects) ? dash.projects : [];
        const certList = Array.isArray(certs) ? certs : [];
        const startedCount = projects.length;
        const stepsStartedCount = projects.filter(
          (p) => (p.stats?.progress || 0) > 0,
        ).length;
        const completedCount = projects.filter(
          (p) => (p.stats?.progress || 0) === 100 || Boolean(p.stats?.quizPassed),
        ).length;

        setStats({
          startedCount,
          stepsStartedCount,
          completedCount,
          certificatesCount: certList.length,
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const achievements = [
    {
      id: 1,
      icon: "🚀",
      title: "First Project",
      description: "Enroll and start working on your first AI project.",
      unlocked: stats.startedCount >= 1,
    },
    {
      id: 2,
      icon: "⚡",
      title: "Hands-On Builder",
      description: "Pass code validation on at least one project step.",
      unlocked: stats.stepsStartedCount >= 1,
    },
    {
      id: 3,
      icon: "🏆",
      title: "Certified Graduate",
      description: "Complete all steps and pass a final quiz to earn a certificate.",
      unlocked: stats.completedCount >= 1 || stats.certificatesCount >= 1,
    },
    {
      id: 4,
      icon: "🧠",
      title: "AI Specialist",
      description: "Complete 3 or more hands-on AI projects end to end.",
      unlocked: stats.completedCount >= 3,
    },
  ];

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-3xl border border-slate-200 bg-white p-6" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {achievements.map((item) => (
        <div
          key={item.id}
          className={`rounded-3xl border p-6 shadow-sm transition ${
            item.unlocked
              ? "border-amber-200 bg-white"
              : "border-slate-200 bg-slate-50 opacity-75"
          }`}
        >
          <div className="text-5xl">{item.icon}</div>

          <h2 className="mt-4 text-xl font-bold text-[#16223A]">{item.title}</h2>

          <p className="mt-2 text-sm text-slate-600">{item.description}</p>

          <div className="mt-5">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                item.unlocked
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {item.unlocked ? "Unlocked" : "Locked"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
