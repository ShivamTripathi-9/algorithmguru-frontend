import { useEffect, useState } from "react";
import { FolderOpen, Trophy } from "lucide-react";
import { getDashboard } from "../../lib/api";

const statsConfig = [
  { key: "projectsStarted", title: "Projects Started", icon: FolderOpen },
  { key: "completed", title: "Completed", icon: Trophy },
];

export default function StatsGrid() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getDashboard();
      const projects = Array.isArray(data?.projects) ? data.projects : [];

      const completedProjectsCount = projects.filter(
        (p) => p.stats?.progress === 100
      ).length;

      setStats({
        projectsStarted: data?.activeProjects ?? 0,
        completed: completedProjectsCount,
      });
    } catch (err) {
      console.error(err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-[104px] animate-pulse rounded-2xl border border-[#16223A]/8 bg-white" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-sm text-red-500">{error}</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      {statsConfig.map((item) => {
        const Icon = item.icon;
        const value = stats[item.key];

        return (
          <div key={item.title} className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5B6E8C]">{item.title}</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#16223A]">
                  {value}
                </h2>
              </div>
              <div className="rounded-xl bg-[#119DA4]/10 p-3">
                <Icon className="text-[#119DA4]" size={20} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}