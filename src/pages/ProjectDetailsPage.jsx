import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import { getProject, getProjectTasks, getProgress, restartProject } from "../lib/api";
import { listSteps, isProjectLinked } from "../lib/executeApi";
import { normalizeProjectData } from "../lib/projectCatalog";
import useAuthStore from "../store/authStore";
import ProjectHero from "../components/projectDetails/ProjectHero";
import ProjectOverview from "../components/projectDetails/ProjectOverview";
import SkillsLearned from "../components/projectDetails/SkillsLearned";
import LearningOutcomes from "../components/projectDetails/LearningOutcomes";
import ProjectSteps from "../components/projectDetails/ProjectSteps";
import StartLearningCard from "../components/projectDetails/StartLearningCard";

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProjectDetails = useCallback(async () => {
    const data = await getProject(id);
    if (!data) {
      return null;
    }

    let dbTasks = [];
    try {
      dbTasks = await getProjectTasks(id);
    } catch (e) {
      console.warn("Could not fetch DB tasks for project", e);
    }

    let steps;
    if (Array.isArray(dbTasks) && dbTasks.length > 0) {
      steps = dbTasks.map((t, i) => {
        let desc = t.description;
        if (!desc && t.content) {
          try {
            const parsed = typeof t.content === "string" ? JSON.parse(t.content) : t.content;
            desc = parsed.instructions || parsed.description;
          } catch {
            // ignore
          }
        }
        return {
          id: t.task_order || i + 1,
          dbId: t.id,
          title: t.title || `Step ${i + 1}`,
          description: desc || "",
        };
      });
    } else {
      const linked = isProjectLinked(data.slug);
      if (linked) {
        try {
          const backendSteps = await listSteps(data.slug);
          const list = Array.isArray(backendSteps) ? backendSteps : backendSteps?.steps ?? [];
          steps = list.map((s, i) => ({
            id: i + 1,
            title: s.title ?? s.name ?? `Step ${i + 1}`,
            description: s.description ?? "",
          }));
        } catch {
          steps = Array.from({ length: 8 }, (_, i) => ({
            id: i + 1,
            title: `Step ${i + 1}`,
            description: "",
          }));
        }
      } else {
        steps = [{ id: 1, title: "Coming soon", description: "" }];
      }
    }

    let progressPct = 0;
    let progressData = {};
    if (isAuthenticated) {
      try {
        progressData = await getProgress(id);
        progressPct = progressData.progress ?? 0;
      } catch {
        // not started yet, stays 0%
      }
    }

    const normalized = normalizeProjectData({
      ...data,
      progress: progressPct,
      stepsComplete: progressData.stepsComplete,
      quizRequired: progressData.quizRequired,
      quizPassed: progressData.quizPassed,
    });

    return {
      ...normalized,
      steps,
    };
  }, [id, isAuthenticated]);

  useEffect(() => {
    let cancelled = false;

    fetchProjectDetails()
      .then((resolved) => {
        if (!cancelled) setProject(resolved);
      })
      .catch(() => {
        if (!cancelled) toast.error("Couldn't load project");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchProjectDetails]);

  const handleRestart = async () => {
    if (!window.confirm("Are you sure you want to restart this project? Your step progress and quiz attempts for this project will be reset.")) {
      return;
    }
    try {
      await restartProject(id);
      toast.success("Project reset! Starting fresh from Step 1.");
      setLoading(true);
      const updated = await fetchProjectDetails();
      setProject(updated);
      setLoading(false);
      navigate(`/learn/${id}/1`);
    } catch (err) {
      setLoading(false);
      toast.error(err.message || "Could not restart project");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[#5B6E8C]">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-semibold tracking-tight text-[#16223A]">
          Project not found
        </h2>
        <button
          onClick={() => navigate("/projects")}
          className="rounded-lg bg-[#119DA4] px-6 py-3 font-medium text-white transition hover:bg-[#0C7E83]"
        >
          Back to projects
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAFB]">
      {/* Top back navigation bar */}
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <button
          onClick={() => navigate("/projects")}
          className="inline-flex items-center gap-2 rounded-lg py-1.5 text-sm font-medium text-[#5B6E8C] transition hover:text-[#16223A]"
        >
          <ArrowLeft size={16} />
          Back to all projects
        </button>
      </div>

      <ProjectHero project={project} />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <ProjectOverview project={project} />
          <SkillsLearned project={project} />
          <LearningOutcomes project={project} />
          <ProjectSteps project={project} />
        </div>

        <div>
          <StartLearningCard project={project} onRestart={handleRestart} />
        </div>
      </div>
    </div>
  );
}
