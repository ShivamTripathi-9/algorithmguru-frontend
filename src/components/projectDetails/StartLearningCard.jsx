import { useNavigate } from "react-router-dom";
import { Brain, RotateCcw, Award, Play } from "lucide-react";

export default function StartLearningCard({ project, onRestart }) {
  const navigate = useNavigate();

  const isCompleted = Boolean(project.progress === 100 || project.quizPassed);
  const isQuizReady = Boolean(project.quizRequired || (project.progress === 90 && !isCompleted));
  const isInProgress = Boolean(project.progress > 0 && !isCompleted && !isQuizReady);

  const getHeading = () => {
    if (isCompleted) return "Project Certified!";
    if (isQuizReady) return "All Steps Completed!";
    if (isInProgress) return "Continue Your Build";
    return "Ready to Start?";
  };

  const getSubtext = () => {
    if (isCompleted) {
      return "Congratulations! You completed all steps and passed the certification quiz.";
    }
    if (isQuizReady) {
      return "You finished all coding steps! Take the project quiz now to earn your official certificate.";
    }
    if (isInProgress) {
      return "Pick up right where you left off and finish the remaining steps.";
    }
    return "Complete this project step by step with real code validation and track your progress.";
  };

  const getPrimaryAction = () => {
    if (isCompleted) {
      return {
        label: "View Certificate",
        icon: Award,
        onClick: () => navigate("/certificates"),
      };
    }
    if (isQuizReady) {
      return {
        label: "Take the Quiz",
        icon: Brain,
        onClick: () => navigate(`/projects/${project.id}/quiz`),
      };
    }
    if (isInProgress) {
      return {
        label: "Continue Learning",
        icon: Play,
        onClick: () => navigate(`/learn/${project.id}/1`),
      };
    }
    return {
      label: "Start Learning",
      icon: Play,
      onClick: () => navigate(`/learn/${project.id}/1`),
    };
  };

  const primaryAction = getPrimaryAction();
  const ActionIcon = primaryAction.icon;

  return (
    <div className="sticky top-24 rounded-2xl border border-[#16223A]/8 bg-white p-8 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-[#16223A]">
          {getHeading()}
        </h2>
        {isCompleted && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            Certified
          </span>
        )}
      </div>

      <p className="mt-3 text-sm text-[#5B6E8C] leading-relaxed">
        {getSubtext()}
      </p>

      {/* Progress Bar */}
      <div className="mt-6">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-[#5B6E8C]">Project progress</span>
          <span className="font-semibold text-[#16223A]">{project.progress}%</span>
        </div>

        <div className="h-2 rounded-full bg-[#16223A]/8 overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              isCompleted ? "bg-emerald-500" : "bg-[#119DA4]"
            }`}
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={primaryAction.onClick}
        className={`mt-8 flex w-full items-center justify-center gap-2 rounded-lg py-3 font-medium text-white transition ${
          isCompleted
            ? "bg-[#16223A] hover:bg-[#119DA4]"
            : "bg-[#119DA4] hover:bg-[#0C7E83]"
        }`}
      >
        <ActionIcon size={18} />
        {primaryAction.label}
      </button>

      {/* Review Steps option if completed */}
      {isCompleted && (
        <button
          onClick={() => navigate(`/learn/${project.id}/1`)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#16223A]/15 py-2.5 text-sm font-medium text-[#16223A] transition hover:border-[#119DA4] hover:text-[#119DA4]"
        >
          Review Coding Steps
        </button>
      )}

      {/* Direct quiz option if not completed and not in quiz ready state */}
      {!isCompleted && !isQuizReady && (
        <button
          onClick={() => navigate(`/projects/${project.id}/quiz`)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#119DA4]/30 py-2.5 text-sm font-medium text-[#0C7E83] transition hover:bg-[#119DA4]/5"
        >
          <Brain size={16} />
          Preview Quiz
        </button>
      )}

      {/* Restart Button (available if started or completed) */}
      {(project.progress > 0 || isCompleted) && onRestart && (
        <div className="mt-6 pt-5 border-t border-[#16223A]/8">
          <button
            onClick={onRestart}
            className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-[#5B6E8C] transition hover:text-rose-600 hover:bg-rose-50"
          >
            <RotateCcw size={14} />
            Restart Project from Beginning
          </button>
        </div>
      )}
    </div>
  );
}
