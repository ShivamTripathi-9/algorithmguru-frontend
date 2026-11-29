import { useEffect, useState } from "react";
import { ArrowRight, Compass, CheckCircle2, RotateCcw, Brain, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getDashboard, restartProject } from "../../lib/api";

export default function ContinueLearning() {
  const navigate = useNavigate();

  const [activeProjects, setActiveProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchActiveProjects();
  }, []);

  const fetchActiveProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getDashboard();
      const list = Array.isArray(data?.projects) ? data.projects : [];

      setActiveProjects(list);
    } catch (err) {
      console.error(err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = async (projectId, title) => {
    if (!window.confirm(`Are you sure you want to restart "${title}"? All step progress will be reset.`)) {
      return;
    }
    try {
      await restartProject(projectId);
      toast.success(`Restarted "${title}"!`);
      await fetchActiveProjects();
    } catch (err) {
      toast.error(err.message || "Failed to restart project");
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
        <p className="text-center text-sm text-[#5B6E8C]">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
        <p className="text-center text-sm text-red-500">{error}</p>
      </div>
    );
  }

  const inProgressProjects = activeProjects.filter(
    (item) => (item.stats?.progress || 0) < 100 && !item.stats?.quizPassed
  );
  const completedProjects = activeProjects.filter(
    (item) => (item.stats?.progress || 0) === 100 || item.stats?.quizPassed
  );

  return (
    <div className="space-y-6">
      {/* 1. IN PROGRESS SECTION */}
      <div className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#16223A]">
              Continue learning
            </h2>
            <p className="mt-1 text-sm text-[#5B6E8C]">Resume where you left off.</p>
          </div>
          <span className="rounded-full bg-[#119DA4]/10 px-3 py-1 text-xs font-semibold text-[#119DA4]">
            {inProgressProjects.length} In Progress
          </span>
        </div>

        {inProgressProjects.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#16223A]/15 py-8 text-center">
            <div className="mb-3 rounded-full bg-[#119DA4]/10 p-3">
              <Compass className="text-[#119DA4]" size={20} />
            </div>
            <h3 className="text-base font-medium text-[#16223A]">
              No projects currently in progress
            </h3>
            <p className="mt-1 max-w-sm text-xs text-[#5B6E8C]">
              Pick a new project to start building and tracking your AI learning progress.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {inProgressProjects.map((item) => {
              const { enrollment, project, stats } = item;
              const isQuizReady = Boolean(stats?.quizRequired || stats?.progress === 90);

              return (
                <div
                  key={enrollment.id}
                  className="rounded-xl border border-[#16223A]/8 p-5 transition hover:border-[#119DA4]/40 cursor-pointer"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-[#119DA4]">
                        {project.category?.replace(/-/g, " ")}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#16223A]">
                        {project.title}
                      </h3>
                    </div>
                    <ArrowRight className="text-[#5B6E8C]" size={18} />
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="text-[#5B6E8C]">Progress</span>
                      <span className="font-semibold text-[#16223A]">
                        {stats?.progress || 0}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#16223A]/8">
                      <div
                        className="h-full rounded-full bg-[#119DA4] transition-all duration-300"
                        style={{ width: `${stats?.progress || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(
                          isQuizReady
                            ? `/projects/${project.id}/quiz`
                            : `/learn/${project.id}/1`
                        );
                      }}
                      className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white transition ${
                        isQuizReady
                          ? "bg-[#119DA4] hover:bg-[#0C7E83]"
                          : "bg-[#16223A] hover:bg-[#119DA4]"
                      }`}
                    >
                      {isQuizReady ? <Brain size={14} /> : null}
                      {isQuizReady ? "Take Quiz (Finish 100%)" : "Continue Project"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. COMPLETED PROJECTS SECTION */}
      {completedProjects.length > 0 && (
        <div className="rounded-2xl border border-emerald-500/20 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="rounded-full bg-emerald-100 p-1.5 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[#16223A]">
                  Completed Projects
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6E8C]">100% finished & certified</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              {completedProjects.length} Completed
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {completedProjects.map((item) => {
              const { enrollment, project } = item;

              return (
                <div
                  key={enrollment.id}
                  className="rounded-xl border border-emerald-500/15 bg-emerald-50/20 p-5 transition hover:border-emerald-500/40"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 uppercase">
                        Certified
                      </span>
                      <h3 className="mt-1 text-lg font-semibold text-[#16223A]">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5B6E8C]">Progress: 100%</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => navigate("/certificates")}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                    >
                      <Award size={14} />
                      View Certificate
                    </button>

                    <button
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#16223A]/15 px-3 py-2 text-xs font-medium text-[#16223A] hover:border-[#119DA4] hover:text-[#119DA4] transition"
                    >
                      Review Project
                    </button>

                    <button
                      onClick={() => handleRestart(project.id, project.title)}
                      className="flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition ml-auto"
                      title="Reset progress and start again"
                    >
                      <RotateCcw size={13} />
                      Restart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Explore All Projects button */}
      <button
        onClick={() => navigate("/projects")}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#16223A]/10 bg-white py-3 font-medium text-[#16223A] transition hover:border-[#119DA4]/40 hover:text-[#119DA4]"
      >
        Explore All Projects
        <ArrowRight size={18} />
      </button>
    </div>
  );
}
