import { CheckCircle2, XCircle } from "lucide-react";

const HOTKEYS = ["A", "B", "C", "D"];

export default function QuizQuestion({ question, selected, locked, onSelect }) {
  return (
    <div key={question.id} className="animate-quiz-pop">
      <h2 className="font-quiz-display text-xl font-semibold leading-snug text-[#16223A] sm:text-2xl">
        {question.prompt}
      </h2>

      {question.code && (
        <pre className="font-quiz-mono mt-4 overflow-x-auto rounded-xl bg-[#16223A] p-4 text-[13px] leading-relaxed text-[#7FE7EC]">
          {question.code}
        </pre>
      )}

      <div className="mt-6 space-y-3">
        {question.options.map((option, i) => {
          const isCorrect = i === question.answer;
          const isSelected = selected === i;

          let stateClass = "border-[#16223A]/10 bg-white hover:border-[#119DA4]/50 hover:bg-[#119DA4]/5";
          if (locked) {
            if (isCorrect) {
              stateClass = "border-[#119DA4] bg-[#119DA4]/10";
            } else if (isSelected && !isCorrect) {
              stateClass = "animate-quiz-shake border-[#E1523D] bg-[#E1523D]/8";
            } else {
              stateClass = "border-[#16223A]/8 bg-white opacity-60";
            }
          }

          return (
            <button
              key={i}
              disabled={locked}
              onClick={() => onSelect(i)}
              className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${stateClass} ${
                locked ? "cursor-default" : "cursor-pointer"
              }`}
            >
              <span
                className={`font-quiz-mono flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${
                  locked && isCorrect
                    ? "border-[#119DA4] bg-[#119DA4] text-white"
                    : locked && isSelected && !isCorrect
                      ? "border-[#E1523D] bg-[#E1523D] text-white"
                      : "border-[#16223A]/15 text-[#5B6E8C]"
                }`}
              >
                {HOTKEYS[i]}
              </span>

              <span className="flex-1 font-medium text-[#16223A]">{option}</span>

              {locked && isCorrect && <CheckCircle2 size={20} className="shrink-0 text-[#119DA4]" />}
              {locked && isSelected && !isCorrect && <XCircle size={20} className="shrink-0 text-[#E1523D]" />}
            </button>
          );
        })}
      </div>

      {locked && (
        <div className="animate-quiz-pop mt-5 rounded-xl border border-[#16223A]/8 bg-[#F7FAFB] p-4 text-sm text-[#16223A]/80">
          <span className="font-quiz-mono mr-2 font-bold text-[#119DA4]">// explain</span>
          {question.explain}
        </div>
      )}
    </div>
  );
}