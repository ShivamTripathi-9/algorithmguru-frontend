import { useNavigate } from "react-router-dom";
import { Trophy, RotateCcw, ArrowLeft, Flame, Award } from "lucide-react";

export default function QuizResults({ projectId, correctCount, total, bestStreak, passScore, saving = false, certificate, resultError, onRetake }) {
  const navigate = useNavigate();
  const pct = Math.round((correctCount / total) * 100);
  const passed = pct >= passScore;

  return (
    <div className="animate-quiz-pop mx-auto w-full max-w-xl rounded-2xl border border-[#16223A]/8 bg-white/90 p-8 text-center shadow-[0_20px_60px_-20px_rgba(22,34,58,0.25)] backdrop-blur-sm sm:p-10">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
          passed ? "bg-[#119DA4]/10" : "bg-[#E1523D]/10"
        }`}
      >
        <Trophy size={30} className={passed ? "text-[#119DA4]" : "text-[#E1523D]"} />
      </div>

      <h1 className="font-quiz-display mt-5 text-2xl font-bold text-[#16223A] sm:text-3xl">
        {passed ? "Quiz cleared" : "Not quite there"}
      </h1>
      <p className="mt-2 text-[#5B6E8C]">
        {passed
          ? "Solid work — that concept is sticking."
          : `You need ${passScore}% to pass. Review the explanations and run it back.`}
      </p>

      {saving && <p className="mt-3 text-sm text-[#5B6E8C]">Saving your result...</p>}
      {resultError && <p role="alert" className="mt-3 text-sm text-rose-600">{resultError}</p>}
      {passed && certificate && (
        <p className="mt-3 text-sm font-medium text-[#0C7E83]">
          Certificate {certificate.certificate_number} issued!
        </p>
      )}

      <div className="font-quiz-mono mt-8 text-6xl font-bold text-[#16223A]">
        {pct}
        <span className="text-2xl text-[#5B6E8C]">%</span>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#16223A]/8 bg-[#F7FAFB] p-4">
          <div className="font-quiz-mono text-xl font-bold text-[#16223A]">
            {correctCount}/{total}
          </div>
          <div className="mt-1 text-xs text-[#5B6E8C]">Correct answers</div>
        </div>
        <div className="rounded-xl border border-[#16223A]/8 bg-[#F7FAFB] p-4">
          <div className="font-quiz-mono flex items-center justify-center gap-1 text-xl font-bold text-[#16223A]">
            <Flame size={16} className="text-[#119DA4]" />
            {bestStreak}
          </div>
          <div className="mt-1 text-xs text-[#5B6E8C]">Best streak</div>
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        {!passed && <button
          onClick={onRetake}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#16223A]/15 py-3 font-quiz-display font-semibold text-[#16223A] transition hover:bg-[#16223A]/5"
        >
          <RotateCcw size={16} />
          Retake quiz
        </button>}
        {passed && <button
          onClick={() => navigate(certificate?.id ? `/certificates?id=${certificate.id}` : "/certificates")}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#119DA4] py-3 font-quiz-display font-semibold text-white transition hover:bg-[#0C7E83]"
        >
          <Award size={18} />
          View certificate
        </button>}
        <button
          onClick={() => navigate(`/projects/${projectId}`)}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#119DA4] py-3 font-quiz-display font-semibold text-white transition hover:bg-[#0C7E83]"
        >
          <ArrowLeft size={16} />
          Back to project
        </button>
      </div>
    </div>
  );
}