import { useNavigate } from "react-router-dom";
import { Clock3, ArrowRight, BarChart3, CheckCircle, Brain, RotateCcw } from "lucide-react";

const difficultyColors = {
  Beginner: "bg-[#119DA4]/10 text-[#119DA4]",
  Intermediate: "bg-amber-100 text-amber-700",
  Advanced: "bg-rose-100 text-rose-700",
};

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
            src={project.image}
            alt={project.title}
            className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
          />

          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium ${
              difficultyColors[project.difficulty] || difficultyColors.Beginner
            }`}
          >
            {project.difficulty}
          </span>

          {isCompleted && (
            <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-emerald-500/90 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-white shadow-sm">
              <CheckCircle size={13} />
              Completed
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-6 pb-2">
          <p className="text-sm font-medium text-[#119DA4]">{project.category}</p>

          <h3 className="mt-2 text-xl font-semibold text-[#16223A] line-clamp-1">{project.title}</h3>

          <p className="mt-3 line-clamp-2 text-sm text-[#5B6E8C]">{project.description}</p>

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
