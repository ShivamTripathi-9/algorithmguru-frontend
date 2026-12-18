import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { listProjects, getDashboard, restartProject } from "../lib/api";
import { CATEGORY_FILTERS, normalizeCategory } from "../lib/categories";
import { normalizeProjectData, sortProjects } from "../lib/projectCatalog";
import useAuthStore from "../store/authStore";
import ProjectsHero from "../components/projects/ProjectsHero";
import SearchBar from "../components/projects/SearchBar";
import FilterBar from "../components/projects/FilterBar";
import SortDropdown from "../components/projects/SortDropdown";
import ViewToggle from "../components/projects/ViewToggle";
import ProjectsGrid from "../components/projects/ProjectsGrid";
import Pagination from "../components/projects/Pagination";
import { CheckCircle2, Clock, Layers } from "lucide-react";

const PAGE_SIZE = 6;

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const rawCategory = searchParams.get("category");
  const normalizedUrlCategory = rawCategory ? normalizeCategory(rawCategory) : "All";
  const category = CATEGORY_FILTERS.includes(normalizedUrlCategory)
    ? normalizedUrlCategory
    : "All";

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [statusTab, setStatusTab] = useState("all"); // 'all' | 'in-progress' | 'completed'
  const [difficulty, setDifficulty] = useState("All");
  const [sort, setSort] = useState("Beginner First");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      listProjects(),
      isAuthenticated ? getDashboard().catch(() => null) : Promise.resolve(null),
    ])
      .then(([data, dashboardData]) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data?.projects ?? [];
        const normalized = list.map(normalizeProjectData);

        const statsByProjectId = new Map();
        if (Array.isArray(dashboardData?.projects)) {
          for (const item of dashboardData.projects) {
            const pid = item?.project?.id || item?.project?._id;
            if (pid && item?.stats) {
              statsByProjectId.set(pid, item.stats);
            }
          }
        }

        const withProgress = normalized.map((p) => {
          const stats = statsByProjectId.get(p.id);
          if (!stats) return p;
          return {
            ...p,
            progress: stats.progress ?? 0,
            quizPassed: Boolean(stats.quizPassed),
            quizRequired: Boolean(stats.quizRequired),
            stepsComplete: Boolean(stats.stepsComplete),
          };
        });

        setLoadError(false);
        setProjects(withProgress);
      })
      .catch(() => {
        if (cancelled) return;
        toast.error("Couldn't load projects from server");
        setLoadError(true);
        setProjects([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleRestart = async (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    const title = project?.title || "this project";
    if (!window.confirm(`Are you sure you want to restart "${title}"? All step progress will be reset.`)) {
      return;
    }

    try {
      await restartProject(projectId);
      toast.success(`Restarted "${title}"!`);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, progress: 0, quizPassed: false, quizRequired: false, stepsComplete: false }
            : p
        )
      );
    } catch (err) {
      toast.error(err.message || "Failed to restart project");
    }
  };

  const inProgressCount = useMemo(
    () => projects.filter((p) => p.progress > 0 && p.progress < 100 && !p.quizPassed).length,
    [projects]
  );
  const completedCount = useMemo(
    () => projects.filter((p) => p.progress === 100 || p.quizPassed).length,
    [projects]
  );

  const filtered = useMemo(() => {
    let list = [...projects];

    if (statusTab === "in-progress") {
      list = list.filter((p) => p.progress > 0 && p.progress < 100 && !p.quizPassed);
    } else if (statusTab === "completed") {
      list = list.filter((p) => p.progress === 100 || p.quizPassed);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.difficulty.toLowerCase().includes(q) ||
          (Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    if (difficulty !== "All") list = list.filter((p) => p.difficulty === difficulty);
    if (category !== "All") {
      list = list.filter((p) => normalizeCategory(p.category) === category);
    }

    return sortProjects(list, sort);
  }, [projects, statusTab, search, difficulty, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (type, value) => {
    setPage(1);
    if (type === "difficulty") setDifficulty(value);
    if (type === "category") {
      const next = new URLSearchParams(searchParams);
      if (value === "All") {
        next.delete("category");
      } else {
        next.set("category", value);
      }
      setSearchParams(next);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusTab("all");
    setDifficulty("All");
    setSort("Beginner First");
    setPage(1);
    if (searchParams.has("category") || searchParams.has("search")) {
      const next = new URLSearchParams(searchParams);
      next.delete("category");
      next.delete("search");
      setSearchParams(next);
    }
  };

  return (
    <>
      <ProjectsHero />

      <section className="bg-[#F7FAFB] py-8">
        <div className="mx-auto max-w-7xl px-4">
          {isAuthenticated && (
            <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#16223A]/10 pb-4">
              <button
                onClick={() => { setStatusTab("all"); setPage(1); }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  statusTab === "all"
                    ? "bg-[#16223A] text-white shadow-sm"
                    : "border border-[#16223A]/10 bg-white text-[#5B6E8C] hover:text-[#16223A]"
                }`}
              >
                <Layers size={16} />
                All Projects ({projects.length})
              </button>

              <button
                onClick={() => { setStatusTab("in-progress"); setPage(1); }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  statusTab === "in-progress"
                    ? "bg-[#119DA4] text-white shadow-sm"
                    : "border border-[#16223A]/10 bg-white text-[#5B6E8C] hover:text-[#16223A]"
                }`}
              >
                <Clock size={16} />
                In Progress ({inProgressCount})
              </button>

              <button
                onClick={() => { setStatusTab("completed"); setPage(1); }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  statusTab === "completed"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-[#16223A]/10 bg-white text-[#5B6E8C] hover:text-[#16223A]"
                }`}
              >
                <CheckCircle2 size={16} />
                Completed ({completedCount})
              </button>
            </div>
          )}

          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} />

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <FilterBar
              difficulty={difficulty}
              category={category}
              onChange={handleFilterChange}
            />

            <div className="flex items-center gap-3">
              <SortDropdown value={sort} onChange={(v) => { setSort(v); setPage(1); }} />
              <ViewToggle view={view} onChange={setView} />
            </div>
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="py-16 text-center text-[#5B6E8C]">Loading projects...</div>
            ) : loadError ? (
              <div className="py-16 text-center text-[#5B6E8C]">
                Couldn&apos;t reach the server. Please try again in a bit.
              </div>
            ) : (
              <ProjectsGrid
                projects={paginated}
                view={view}
                onReset={resetFilters}
                onRestart={isAuthenticated ? handleRestart : undefined}
              />
            )}
          </div>

          {filtered.length > PAGE_SIZE && (
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          )}
        </div>
      </section>
    </>
  );
}
