import { FolderOpen, Trophy } from "lucide-react";
import useDashboardStore from "../../store/dashboardStore";

const statsConfig = [
  { key: "projectsStarted", title: "Projects Started", icon: FolderOpen },
  { key: "completed", title: "Completed", icon: Trophy },
];

export default function StatsGrid() {
  const data = useDashboardStore((s) => s.data);
  const loading = useDashboardStore((s) => s.loading);
  const error = useDashboardStore((s) => s.error);

  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 gap-5">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-[104px] animate-pulse rounded-2xl border border-[#16223A]/8 bg-white" />
        ))}
      </div>
    );
  }

  if (error && !data) {
    return <p className="text-center text-sm text-red-500">{error}</p>;
  }

  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const completedProjectsCount = projects.filter(
    (p) => p.stats?.progress === 100 || Boolean(p.stats?.quizPassed)
  ).length;

  const stats = {
    projectsStarted: data?.activeProjects ?? projects.length ?? 0,
    completed: completedProjectsCount,
  };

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
