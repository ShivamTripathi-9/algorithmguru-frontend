import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FileText, Code2, Eye, Copy, Check } from "lucide-react";

// APIs
import { executeCode, pollJob, isProjectLinked } from "../lib/executeApi";
import { getProject, getProjectTasks, startProject, getProgress, submitTask } from "../lib/api";

// Components
import TutorialSidebar from "../components/learn/TutorialSidebar";
import ResizableSplit from "../components/learn/ResizableSplit";
import StepContent from "../components/learn/StepContent";
import EditorToolbar from "../components/learn/EditorToolbar";
import CodeEditor from "../components/learn/CodeEditor";
import OutputConsole from "../components/learn/OutputConsole";

const getDraftStorageKey = (projectId, stepId) => `algoguru_draft_${projectId}_${stepId}`;

function readSavedDraft(projectId, stepId) {
  try {
    return sessionStorage.getItem(getDraftStorageKey(projectId, stepId));
  } catch {
    return null;
  }
}

function writeSavedDraft(projectId, stepId, value) {
  try {
    sessionStorage.setItem(getDraftStorageKey(projectId, stepId), value);
  } catch {
    // ignore storage errors
  }
}

function clearSavedDraft(projectId, stepId) {
  try {
    sessionStorage.removeItem(getDraftStorageKey(projectId, stepId));
  } catch {
    // ignore storage errors
  }
}

function StepWorkspace({
  projectId,
  project,
  step,
  totalSteps,
  isBackendLinked,
  completedIds,
  onSelectStep,
  onProgressUpdated,
  mobileSidebarOpen,
  setMobileSidebarOpen,
}) {
  const navigate = useNavigate();

  const defaultCode = isBackendLinked
    ? step.starterCode || "# No starter code provided."
    : "# This project isn't connected to the execution backend yet.\n";

  const [code, setCode] = useState(() => readSavedDraft(projectId, step.id) ?? defaultCode);
  const [activeTab, setActiveTab] = useState("instructions");
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [solutionCopied, setSolutionCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopySolution = async () => {
    const text = step.solutionCode || "";
    if (!text) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!copied) throw new Error("Copy command failed");
      }

      setSolutionCopied(true);
      toast.success("Solution copied to clipboard");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setSolutionCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      toast.error("Couldn't copy solution to clipboard");
    }
  };

  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    if (isBackendLinked) {
      writeSavedDraft(projectId, step.id, nextCode);
    }
  };

  const handleRun = async () => {
    setRunning(true);
    setRunResult(null);
    setOutput("Running...");
    try {
      const { job_id } = await executeCode(project.slug, step.id, code);
      const result = await pollJob(job_id);
      setOutput([result.stdout, result.stderr].filter(Boolean).join("\n") || "(no output)");
      setRunResult({ success: result.success, message: result.message, errors: result.errors });
      if (result.success) toast.success("Run succeeded!");
    } catch (err) {
      setOutput(`Could not reach the execution backend:\n${err.message}`);
      toast.error("Execution failed");
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { job_id } = await executeCode(project.slug, step.id, code);
      const result = await pollJob(job_id);

      setOutput([result.stdout, result.stderr].filter(Boolean).join("\n") || "(no output)");
      setRunResult({ success: result.success, message: result.message, errors: result.errors });

      if (isBackendLinked && step.dbId) {
        try {
          await submitTask(step.dbId, {
            language: "python",
            sourceCode: code,
            projectId,
            passed: result.success,
          });
          await onProgressUpdated();
        } catch (err) {
          toast.error(`Couldn't save submission: ${err.message}`);
        }
      }

      if (result.success) {
        toast.success("Submitted successfully!");
      } else {
        toast.error("Submission failed validation");
      }
    } catch (err) {
      toast.error("Could not reach the execution backend");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (!isBackendLinked) return;
    clearSavedDraft(projectId, step.id);
    setOutput("");
    setRunResult(null);
    setCode(step.starterCode || "");
  };

  const leftPaneContent = (
    <div className="flex h-full flex-col overflow-hidden bg-[#0a0a0a]">
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 pt-2">
        <button
          className="mr-2 text-white/70 hover:text-white md:hidden"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open project steps menu"
        >
          ☰
        </button>

        {[
          { key: "instructions", label: "Description", icon: FileText },
          { key: "solution", label: "Solution", icon: Code2 },
        ].map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`-mb-px flex cursor-pointer items-center gap-1.5 rounded-t-md border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "border-indigo-500 text-white"
                  : "border-transparent text-white/50 hover:text-white/80"
              }`}
              style={isActive ? { borderColor: project.accent } : undefined}
            >
              <Icon size={14} />
              {label}
            </button>
          );
        })}
      </div>

      <div className="relative flex-1 overflow-auto">
        <div className={activeTab === "instructions" ? "h-full p-5" : "hidden"}>
          <h2 className="mb-4 text-xl font-semibold text-white">{step.title}</h2>
          <StepContent content={step.instructions} accent={project.accent} />
        </div>

        <div className={activeTab === "solution" ? "flex h-full flex-col" : "hidden"}>
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <p className="text-xs text-white/40">
              Reference solution for this step. Switch back to{" "}
              <span className="font-medium text-white/70">Description</span> to keep working on your own.
            </p>
            {solutionRevealed && (
              <button
                type="button"
                onClick={handleCopySolution}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white"
                aria-label="Copy solution code"
                title="Copy solution code"
              >
                {solutionCopied ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="relative min-h-0 flex-1 bg-[#101010]">
            <div
              className={
                solutionRevealed
                  ? "h-full w-full"
                  : "pointer-events-none h-full w-full select-none blur-sm filter"
              }
            >
              <CodeEditor code={step.solutionCode} readOnly={true} />
            </div>

            {!solutionRevealed && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]/40">
                <button
                  onClick={() => setSolutionRevealed(true)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white shadow-lg transition-transform hover:scale-105"
                  style={{ backgroundColor: project.accent }}
                >
                  <Eye size={16} />
                  See Solution
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const rightPaneContent = (
    <div className="flex h-full flex-col bg-[#101010]">
      <div className="shrink-0">
        <EditorToolbar
          isBackendLinked={isBackendLinked}
          running={running}
          submitting={submitting}
          codeLoading={false}
          onRun={handleRun}
          onSubmit={handleSubmit}
          onReset={handleReset}
          accent={project.accent}
        />
      </div>
      <ResizableSplit
        storageKey="learn-pane-vertical"
        direction="vertical"
        min={30}
        max={85}
        defaultSize={70}
        left={
          <div className="relative h-full min-h-0">
            <CodeEditor code={code} onChange={handleCodeChange} loading={false} />
          </div>
        }
        right={
          <div className="h-full min-h-0 border-t border-white/10 bg-[#0E0E0D]">
            <OutputConsole output={output} runResult={runResult} />
          </div>
        }
      />
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] font-sans text-white">
      <TutorialSidebar
        project={project}
        steps={project.steps}
        completedIds={completedIds}
        activeId={step.id}
        onSelectStep={onSelectStep}
        mobileOpen={mobileSidebarOpen}
      />

      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <main className="relative h-full min-w-0 flex-1">
        {completedIds.size === totalSteps && totalSteps > 0 && (
          <div className="absolute right-4 top-3 z-50 flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-[#09221a]/95 px-4 py-2 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-emerald-200">All steps completed (90%)</span>
            </div>
            <button
              onClick={() => navigate(`/projects/${projectId}/quiz`)}
              className="cursor-pointer rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-black transition hover:bg-emerald-400"
            >
              Take Quiz →
            </button>
            <button
              onClick={() => navigate(`/projects/${projectId}`)}
              className="cursor-pointer rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white/70 transition hover:text-white"
            >
              Exit Project
            </button>
          </div>
        )}

        <ResizableSplit
          storageKey="learn-pane-horizontal"
          left={leftPaneContent}
          right={rightPaneContent}
          direction="horizontal"
          min={25}
          max={75}
          defaultSize={40}
        />
      </main>
    </div>
  );
}

export default function LearnPage() {
  const { projectId, stepId } = useParams();
  const navigate = useNavigate();
  const currentStep = parseInt(stepId, 10) || 1;

  const [loadedState, setLoadedState] = useState({
    projectId: null,
    project: null,
    linked: false,
  });
  const [completedIds, setCompletedIds] = useState(new Set());
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const loadingProject = loadedState.projectId !== projectId;
  const project = loadedState.projectId === projectId ? loadedState.project : null;
  const isBackendLinked = loadedState.projectId === projectId ? loadedState.linked : false;

  const refreshProgress = async (pid, taskList) => {
    try {
      const p = await getProgress(pid);
      const orderSet = new Set(
        (p.completedTaskIds ?? [])
          .map((tid) => taskList.find((t) => t.id === tid)?.task_order)
          .filter((order) => order !== undefined)
      );
      setCompletedIds(orderSet);
    } catch {
      // non-fatal — sidebar just won't reflect saved progress
    }
  };

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getProject(projectId).catch(() => null),
      getProjectTasks(projectId).catch(() => []),
    ])
      .then(async ([projectData, tasksData]) => {
        if (cancelled) return;
        if (!projectData) {
          toast.error("Project not found");
          setLoadedState({ projectId, project: null, linked: false });
          return;
        }

        const linked = isProjectLinked(projectData.slug);
        const formattedSteps = tasksData.map((task) => {
          let content = {};
          try {
            content = typeof task.content === "string" ? JSON.parse(task.content) : (task.content || {});
          } catch (e) {
            console.error("Failed to parse task content JSON", e);
          }

          return {
            id: task.task_order,
            dbId: task.id,
            title: task.title,
            instructions: content.instructions || content.description || task.description || "No instructions provided.",
            starterCode: content.starterCode || "",
            solutionCode: content.solutionCode || "# No solution provided for this step.",
            language: content.language || "python",
          };
        });

        formattedSteps.sort((a, b) => a.id - b.id);

        setLoadedState({
          projectId,
          linked,
          project: {
            ...projectData,
            steps: formattedSteps,
            accent: "#4f46e5",
            category: "Tutorial",
          },
        });

        if (linked) {
          try {
            await startProject(projectId);
          } catch (err) {
            if (!/already started/i.test(err.message || "")) {
              toast.error(`Couldn't start project: ${err.message}`);
            }
          }
          await refreshProgress(projectId, tasksData);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Couldn't load project details");
          setLoadedState({ projectId, project: null, linked: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const totalSteps = project?.steps.length ?? 0;

  const step = useMemo(
    () => project?.steps.find((s) => s.id === currentStep) || project?.steps[0],
    [project, currentStep]
  );

  if (loadingProject) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] font-mono text-sm text-white/50">
        Loading project environment...
      </div>
    );
  }

  if (!project || project.steps.length === 0 || !step) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-[#0a0a0a] text-white">
        <h2 className="text-2xl font-bold">Project Not Found or Empty</h2>
        <button
          onClick={() => navigate("/projects")}
          className="rounded-xl bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const goTo = (stepNum) => {
    if (stepNum > 0 && stepNum <= totalSteps) {
      navigate(`/learn/${projectId}/${stepNum}`);
      setMobileSidebarOpen(false);
    }
  };

  return (
    <StepWorkspace
      key={`${projectId}:${step.id}`}
      projectId={projectId}
      project={project}
      step={step}
      totalSteps={totalSteps}
      isBackendLinked={isBackendLinked}
      completedIds={completedIds}
      onSelectStep={goTo}
      onProgressUpdated={() =>
        refreshProgress(
          projectId,
          project.steps.map((s) => ({ id: s.dbId, task_order: s.id }))
        )
      }
      mobileSidebarOpen={mobileSidebarOpen}
      setMobileSidebarOpen={setMobileSidebarOpen}
    />
  );
}
