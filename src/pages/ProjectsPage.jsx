import { useState, useMemo, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { listProjects, getProgress, restartProject } from "../lib/api";
import ProjectsHero from "../components/projects/ProjectsHero";
import SearchBar from "../components/projects/SearchBar";
import FilterBar from "../components/projects/FilterBar";
import SortDropdown from "../components/projects/SortDropdown";
import ViewToggle from "../components/projects/ViewToggle";
import ProjectsGrid from "../components/projects/ProjectsGrid";
import Pagination from "../components/projects/Pagination";
import { CheckCircle2, Clock, Layers } from "lucide-react";

const PAGE_SIZE = 6;

function normalizeProject(p) {
  return {
    id: p.id,
    title: p.title ?? p.name ?? "Untitled Project",
    description: p.description ?? "",
    category: p.category ?? "AI / ML",
    difficulty: p.difficulty ?? "Beginner",
    time: p.time ?? "Self-paced",
    progress: 0,
    image:
      p.image ??
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80",
  };
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState("all"); // 'all' | 'in-progress' | 'completed'
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Newest");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);

  const fetchProjectsWithProgress = useCallback(async () => {
    try {
      setLoading(true);
      const data = await listProjects();
      const list = Array.isArray(data) ? data : data?.projects ?? [];
      const normalized = list.map(normalizeProject);

      const withProgress = await Promise.all(
        normalized.map(async (p) => {
          try {
            const prog = await getProgress(p.id);
            return {
              ...p,
              progress: prog.progress ?? 0,
              quizPassed: Boolean(prog.quizPassed),
              quizRequired: Boolean(prog.quizRequired),
              stepsComplete: Boolean(prog.stepsComplete),
            };
          } catch {
            return p;
          }
        })
      );

      setProjects(withProgress);
    } catch {
      toast.error("Couldn't load projects from server");
      setLoadError(true);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjectsWithProgress();
  }, [fetchProjectsWithProgress]);

  const handleRestart = async (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    const title = project?.title || "this project";
    if (!window.confirm(`Are you sure you want to restart "${title}"? All step progress will be reset.`)) {
      return;
    }

    try {
      await restartProject(projectId);
      toast.success(`Restarted "${title}"!`);
      // Update locally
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

    // Status tab filter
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
          p.description.toLowerCase().includes(q)
      );
    }

    if (difficulty !== "All") list = list.filter((p) => p.difficulty === difficulty);
    if (category !== "All") list = list.filter((p) => p.category === category);

    if (sort === "Beginner First") list.sort((a, b) => (a.difficulty === "Beginner" ? -1 : 1));
    else if (sort === "Advanced First") list.sort((a, b) => (a.difficulty === "Advanced" ? -1 : 1));
    else if (sort === "Shortest Duration")
      list.sort((a, b) => parseInt(a.time) - parseInt(b.time));
    else if (sort === "Most Popular") list.sort((a, b) => b.progress - a.progress);

    return list;
  }, [projects, statusTab, search, difficulty, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (type, value) => {
    setPage(1);
    if (type === "difficulty") setDifficulty(value);
    if (type === "category") setCategory(value);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusTab("all");
    setDifficulty("All");
    setCategory("All");
    setSort("Newest");
    setPage(1);
  };

  return (
    <>
      <ProjectsHero />

      <section className="bg-[#F7FAFB] py-8">
        <div className="mx-auto max-w-7xl px-4">
          {/* Status Tabs: All | In Progress | Completed */}
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#16223A]/10 pb-4">
            <button
              onClick={() => { setStatusTab("all"); setPage(1); }}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                statusTab === "all"
                  ? "bg-[#16223A] text-white shadow-sm"
                  : "bg-white text-[#5B6E8C] border border-[#16223A]/10 hover:text-[#16223A]"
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
                  : "bg-white text-[#5B6E8C] border border-[#16223A]/10 hover:text-[#16223A]"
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
                  : "bg-white text-[#5B6E8C] border border-[#16223A]/10 hover:text-[#16223A]"
              }`}
            >
              <CheckCircle2 size={16} />
              Completed ({completedCount})
            </button>
          </div>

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
                Couldn't reach the server. Please try again in a bit.
              </div>
            ) : (
              <ProjectsGrid
                projects={paginated}
                view={view}
                onReset={resetFilters}
                onRestart={handleRestart}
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
