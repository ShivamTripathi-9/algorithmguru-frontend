import { useNavigate } from "react-router-dom";
import { Clock3, ArrowRight, BarChart3, CheckCircle, Brain, RotateCcw } from "lucide-react";
import { getProjectImage, handleProjectImageError } from "../../lib/projectImages";
import { DIFFICULTY_BADGE_STYLES } from "../../lib/projectCatalog";

export default function ProjectCard({ project, onRestart }) {
  const navigate = useNavigate();
  const progress = Number(project.progress) || 0;
  const isCompleted = progress === 100 || Boolean(project.quizPassed);
  const isQuizReady = progress === 90 || Boolean(project.quizRequired);
  const isInProgress = progress > 0 && !isCompleted && !isQuizReady;

  const getButtonConfig = () => {
    if (isCompleted) {
      return {
        text: "Completed — View Project",
        icon: CheckCircle,
        className: "bg-emerald-600 hover:bg-emerald-700 text-white",
        target: `/projects/${project.id}`,
      };
    }
    if (isQuizReady) {
      return {
        text: "Take Quiz",
        icon: Brain,
        className: "bg-[#119DA4] hover:bg-[#0C7E83] text-white",
        target: `/projects/${project.id}/quiz`,
      };
    }
    if (isInProgress) {
      return {
        text: "Continue Project",
        icon: ArrowRight,
        className: "bg-[#16223A] hover:bg-[#119DA4] text-white",
        target: `/learn/${project.id}/1`,
      };
    }
    return {
      text: "Start Project",
      icon: ArrowRight,
      className: "bg-[#16223A] hover:bg-[#119DA4] text-white",
      target: `/projects/${project.id}`,
    };
  };

  const btn = getButtonConfig();
  const BtnIcon = btn.icon;

  return (
    <div
      className="group overflow-hidden rounded-2xl bg-white shadow-[0_1px_0_rgba(22,34,58,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer flex flex-col justify-between"
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      <div>
        {/* Image */}
        <div className="relative overflow-hidden">
          <img
            src={getProjectImage(project)}
            alt={project.title}
            onError={(e) => handleProjectImageError(e, project)}
            className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
          />

          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${
              DIFFICULTY_BADGE_STYLES[project.difficulty] || DIFFICULTY_BADGE_STYLES.Beginner
            }`}
          >
            {project.difficulty}
          </span>

          {isCompleted && (
            <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-md">
              <CheckCircle size={13} />
              Completed
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-6 pb-2">
          <p className="text-sm font-semibold text-[#0C7E83]">{project.category}</p>

          <h3 className="mt-2 text-xl font-semibold text-[#16223A] line-clamp-1">{project.title}</h3>

          <p className="mt-3 line-clamp-2 text-sm text-[#5B6E8C]">{project.description}</p>

          {Array.isArray(project.tags) && project.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#16223A]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Meta */}
          <div className="mt-5 flex items-center justify-between text-sm text-[#5B6E8C]">
            <div className="flex items-center gap-2">
              <Clock3 size={16} />
              {project.time}
            </div>

            <div className="flex items-center gap-2 font-medium">
              <BarChart3 size={16} className={isCompleted ? "text-emerald-600" : ""} />
              <span className={isCompleted ? "text-emerald-600 font-semibold" : ""}>
                {progress}%
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-1.5 rounded-full bg-[#16223A]/10 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isCompleted ? "bg-emerald-500" : "bg-[#119DA4]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Buttons container */}
      <div className="p-6 pt-3 space-y-2">
        <button
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-medium transition-colors ${btn.className}`}
          onClick={(e) => {
            e.stopPropagation();
            navigate(btn.target);
          }}
        >
          {btn.text}
          <BtnIcon size={18} />
        </button>

        {isCompleted && onRestart && (
          <button
            className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-[#5B6E8C] transition hover:text-rose-600 hover:bg-rose-50"
            onClick={(e) => {
              e.stopPropagation();
              onRestart(project.id);
            }}
          >
            <RotateCcw size={13} />
            Restart Project
          </button>
        )}
      </div>
    </div>
  );
}
