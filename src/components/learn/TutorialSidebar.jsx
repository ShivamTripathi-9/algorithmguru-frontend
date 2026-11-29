import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Circle, Lock, ChevronLeft, ChevronRight, ArrowLeft, Brain, LogOut } from "lucide-react";

export default function TutorialSidebar({
  project,
  steps,
  completedIds,
  activeId,
  onSelectStep,
  mobileOpen = false,
}) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const completedCount = completedIds.size;
  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 90) : 0;
  const allStepsCompleted = steps.length > 0 && completedCount === steps.length;

  const isLocked = (index) => {
    if (index === 0) return false;
    return !completedIds.has(steps[index - 1].id);
  };

  return (
    <aside
      className={`shrink-0 h-full border-r border-white/10 bg-[#101010] flex flex-col transition-all duration-300 absolute z-40 md:relative ${
        collapsed ? "w-14" : "w-72"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
    >
      {/* Header with Exit option */}
      <div className="px-3 py-3 border-b border-white/10 shrink-0">
        {!collapsed && (
          <div className="mb-2">
            <button
              onClick={() => navigate(`/projects/${project?.id}`)}
              className="group flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
              title="Exit to project overview"
            >
              <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Project</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="min-w-0 pr-2">
              <p className="text-white/40 text-[10px] uppercase tracking-wide mb-0.5 truncate">
                {project?.category}
              </p>
              <p className="text-white text-sm font-medium truncate" title={project?.title}>
                {project?.title}
              </p>
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="cursor-pointer shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-white/50 hover:bg-white/[0.06] transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </div>

      {/* Progress display */}
      {!collapsed && (
        <div className="px-5 pt-3 pb-3 border-b border-white/10">
          <div className="flex items-center justify-between text-xs text-white/40 mb-1.5">
            <span>{completedCount} / {steps.length} complete</span>
            <span className={allStepsCompleted ? "text-emerald-400 font-semibold" : ""}>
              {allStepsCompleted ? "90% (Quiz Next)" : `${progressPct}%`}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                allStepsCompleted ? "bg-emerald-500" : ""
              }`}
              style={{
                width: `${progressPct}%`,
                backgroundColor: allStepsCompleted ? undefined : (project?.accent || "#4f46e5"),
              }}
            />
          </div>
        </div>
      )}

      {collapsed && (
        <div className="px-2 pt-2 pb-3 border-b border-white/10 flex flex-col items-center gap-2">
          <button
            onClick={() => navigate(`/projects/${project?.id}`)}
            className="w-8 h-8 rounded-md flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.06] transition-colors"
            title="Exit to project"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="relative w-8 h-8">
            <svg viewBox="0 0 36 36" className="w-8 h-8 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke={allStepsCompleted ? "#10b981" : (project?.accent || "#4f46e5")}
                strokeWidth="3"
                strokeDasharray={2 * Math.PI * 15.5}
                strokeDashoffset={2 * Math.PI * 15.5 * (1 - progressPct / 100)}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-medium text-white">
              {progressPct}
            </span>
          </div>
        </div>
      )}

      {/* Steps List */}
      <nav className="flex-1 overflow-auto py-2">
        {steps.map((step, index) => {
          const locked = isLocked(index);
          const done = completedIds.has(step.id);
          const active = step.id === activeId;

          const icon = done ? (
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          ) : locked ? (
            <Lock size={14} color="rgba(255,255,255,0.3)" className="shrink-0" />
          ) : (
            <Circle size={16} color="rgba(255,255,255,0.4)" className="shrink-0" />
          );

          return (
            <button
              key={step.id}
              disabled={locked}
              onClick={() => onSelectStep(step.id)}
              title={collapsed ? `${index + 1}. ${step.title}` : undefined}
              className={`w-full flex items-center text-left text-sm transition-colors ${
                collapsed ? "justify-center px-0 py-3" : "gap-3 px-5 py-3"
              } ${
                locked
                  ? "cursor-not-allowed opacity-40"
                  : "cursor-pointer hover:bg-white/[0.04]"
              }`}
              style={{
                backgroundColor: active ? "rgba(255,255,255,0.06)" : "transparent",
                color: active ? "#ffffff" : "rgba(255,255,255,0.65)",
              }}
            >
              {icon}
              {!collapsed && (
                <span className="truncate">
                  {index + 1}. {step.title}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions: Take Quiz / Exit */}
      {!collapsed && (
        <div className="p-3 border-t border-white/10 bg-[#0d0d0d] space-y-2">
          {allStepsCompleted && (
            <button
              onClick={() => navigate(`/projects/${project?.id}/quiz`)}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#119DA4] py-2.5 text-xs font-semibold text-white shadow hover:bg-[#0C7E83] transition"
            >
              <Brain size={14} />
              Take Final Quiz (90% → 100%)
            </button>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => navigate(`/projects/${project?.id}`)}
              className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
            >
              <ArrowLeft size={13} />
              Exit to Project
            </button>

            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
            >
              <LogOut size={13} />
              Dashboard
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
