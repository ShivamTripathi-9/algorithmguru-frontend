import { useNavigate } from "react-router-dom";
import { Brain } from "lucide-react";
export default function StartLearningCard({ project }) {
  const navigate = useNavigate();

  return (
    <div className="sticky top-24 rounded-2xl border border-[#16223A]/8 bg-white p-8">
      <h2 className="text-2xl font-semibold tracking-tight text-[#16223A]">
        {project.quizRequired ? "Project steps complete!" : project.quizPassed ? "Project certified!" : "Ready to start?"}
      </h2>

      <p className="mt-3 text-[#5B6E8C]">
        {project.quizRequired
          ? "Take the project quiz to finish and unlock your certificate."
          : project.quizPassed
            ? "You passed the quiz. Your project is complete and your certificate is ready."
            : "Complete this project step by step and track your learning progress."}
      </p>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-[#5B6E8C]">Project progress</span>
          <span className="font-medium text-[#16223A]">{project.progress}%</span>
        </div>

        <div className="h-2 rounded-full bg-[#16223A]/8">
          <div
            className="h-2 rounded-full bg-[#119DA4]"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      <button
        onClick={() => navigate(project.quizRequired || project.quizPassed ? `/projects/${project.id}/quiz` : `/learn/${project.id}/1`)}
        className="mt-8 w-full rounded-lg bg-[#119DA4] py-3 font-medium text-white transition hover:bg-[#0C7E83]"
      >
        {project.quizRequired || project.quizPassed ? (project.quizPassed ? "View quiz result" : "Start quiz") : "Start learning"}
      </button>
      {!project.quizRequired && !project.quizPassed && <button
        onClick={() => navigate(`/projects/${project.id}/quiz`)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#119DA4]/30 py-3 font-medium text-[#0C7E83] transition hover:bg-[#119DA4]/5"
      >
        <Brain size={16} />
        Take the quiz
      </button>}
    </div>
  );
}