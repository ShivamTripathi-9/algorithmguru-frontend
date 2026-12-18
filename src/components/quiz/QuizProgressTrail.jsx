export default function QuizProgressTrail({ total, current, results }) {
  return (
    <div className="flex w-full items-center">
      {Array.from({ length: total }, (_, i) => {
        const result = results[i];
        const state =
          result === true
            ? "correct"
            : result === false
              ? "wrong"
              : result === null
                ? "answered"
                : i === current
                  ? "active"
                  : "pending";

        const nodeClass =
          state === "correct"
            ? "bg-[#119DA4] border-[#119DA4]"
            : state === "wrong"
              ? "bg-[#E1523D] border-[#E1523D]"
              : state === "answered"
                ? "bg-[#16223A] border-[#16223A]"
                : state === "active"
                  ? "border-[#119DA4] bg-white"
                  : "border-[#16223A]/15 bg-white";

        return (
          <div key={i} className="flex flex-1 items-center last:flex-none">
            <div
              className={`font-quiz-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors ${nodeClass} ${
                state === "active" ? "shadow-[0_0_0_4px_rgba(17,157,164,0.15)]" : ""
              }`}
            >
              <span
                className={
                  state === "correct" || state === "wrong" || state === "answered"
                    ? "text-white"
                    : "text-[#16223A]/70"
                }
              >
                {i + 1}
              </span>
            </div>
            {i < total - 1 && (
              <div
                className={`h-[2px] flex-1 transition-colors ${
                  results[i] !== undefined ? "bg-[#119DA4]/40" : "bg-[#16223A]/10"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
