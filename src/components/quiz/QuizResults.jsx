import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Trophy,
  RotateCcw,
  ArrowLeft,
  Flame,
  Award,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const HOTKEYS = ["A", "B", "C", "D"];

export default function QuizResults({
  projectId,
  questions = [],
  selectedAnswers = {},
  correctCount,
  total,
  bestStreak,
  passScore,
  saving = false,
  certificate,
  serverResult = null,
  resultError,
  onRetake,
}) {
  const navigate = useNavigate();
  const [showReview, setShowReview] = useState(false);

  const displayTotal = serverResult?.total ?? total;
  const serverScore =
    typeof serverResult?.percentage === "number"
      ? serverResult.percentage
      : typeof serverResult?.score === "number"
        ? serverResult.score
        : null;

  const displayCorrect =
    typeof serverResult?.correctCount === "number"
      ? serverResult.correctCount
      : serverScore !== null && displayTotal > 0 && correctCount === 0
        ? Math.round((serverScore / 100) * displayTotal)
        : correctCount;

  const pct =
    serverScore !== null
      ? Math.round(serverScore)
      : displayTotal > 0
        ? Math.round((displayCorrect / displayTotal) * 100)
        : 0;

  const passed =
    typeof serverResult?.passed === "boolean" ? serverResult.passed : pct >= passScore;

  const hasReviewData = questions.some(
    (q) =>
      (Number.isInteger(q.answer) && q.answer >= 0) ||
      (typeof q.explain === "string" && q.explain.trim().length > 0),
  );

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
        {saving && serverResult === null
          ? "Grading quiz..."
          : passed
            ? "Quiz cleared"
            : "Not quite there"}
      </h1>
      <p className="mt-2 text-[#5B6E8C]">
        {passed
          ? "Solid work — that concept is sticking."
          : `You need ${passScore}% to pass. Review the explanations and run it back.`}
      </p>

      {saving && <p className="mt-3 text-sm text-[#5B6E8C]">Saving your result...</p>}
      {resultError && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {resultError}
        </p>
      )}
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
            {displayCorrect}/{displayTotal}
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

      {hasReviewData && (
        <div className="mt-6 text-left">
          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-[#16223A]/10 bg-[#F7FAFB] px-4 py-3 text-sm font-semibold text-[#16223A] transition hover:bg-[#16223A]/5"
          >
            <span>Review answers &amp; explanations</span>
            {showReview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showReview && (
            <div className="mt-3 max-h-80 space-y-3 overflow-y-auto pr-1">
              {questions.map((q, idx) => {
                const chosenIdx = selectedAnswers[idx];
                const hasKey =
                  Number.isInteger(q.answer) &&
                  q.answer >= 0 &&
                  q.answer < (q.options?.length ?? 0);
                const isRight = hasKey && chosenIdx === q.answer;
                const chosenLabel =
                  chosenIdx != null && chosenIdx >= 0 && q.options?.[chosenIdx]
                    ? `${HOTKEYS[chosenIdx] || chosenIdx + 1}. ${q.options[chosenIdx]}`
                    : "No answer (timed out)";
                const rightLabel = hasKey
                  ? `${HOTKEYS[q.answer] || q.answer + 1}. ${q.options[q.answer]}`
                  : null;

                return (
                  <div
                    key={q.id || idx}
                    className="rounded-xl border border-[#16223A]/8 bg-white p-4 text-xs leading-relaxed"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#16223A]">
                        {idx + 1}. {q.prompt}
                      </p>
                      {hasKey &&
                        (isRight ? (
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#119DA4]" />
                        ) : (
                          <XCircle size={16} className="mt-0.5 shrink-0 text-[#E1523D]" />
                        ))}
                    </div>

                    <p className="mt-2 text-[#5B6E8C]">
                      Your answer:{" "}
                      <span
                        className={`font-medium ${
                          hasKey
                            ? isRight
                              ? "text-[#0C7E83]"
                              : "text-[#E1523D]"
                            : "text-[#16223A]"
                        }`}
                      >
                        {chosenLabel}
                      </span>
                    </p>

                    {rightLabel && !isRight && (
                      <p className="mt-1 text-[#0C7E83]">
                        Right answer: <span className="font-semibold">{rightLabel}</span>
                      </p>
                    )}

                    {q.explain && (
                      <p className="mt-2 rounded-lg bg-[#F7FAFB] p-2.5 text-[#16223A]/85">
                        <span className="font-quiz-mono mr-1.5 font-bold text-[#119DA4]">
                          // explain
                        </span>
                        {q.explain}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {!passed && (
          <button
            onClick={onRetake}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#16223A]/15 py-3 font-quiz-display font-semibold text-[#16223A] transition hover:bg-[#16223A]/5"
          >
            <RotateCcw size={16} />
            Retake quiz
          </button>
        )}
        {passed && (
          <button
            onClick={() =>
              navigate(certificate?.id ? `/certificates?id=${certificate.id}` : "/certificates")
            }
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#119DA4] py-3 font-quiz-display font-semibold text-white transition hover:bg-[#0C7E83]"
          >
            <Award size={18} />
            View certificate
          </button>
        )}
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
