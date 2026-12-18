import { Terminal, Zap, Target, ArrowRight, AlertCircle } from "lucide-react";

export default function QuizIntro({
  topic,
  questionCount,
  secondsPerQuestion,
  passScore = 70,
  loading = false,
  error = "",
  onStart,
}) {
  return (
    <div className="animate-quiz-pop mx-auto w-full max-w-xl rounded-2xl border border-[#16223A]/8 bg-white/90 p-8 shadow-[0_20px_60px_-20px_rgba(22,34,58,0.25)] backdrop-blur-sm sm:p-10">
      <div className="font-quiz-mono mb-6 inline-flex items-center gap-2 rounded-full border border-[#119DA4]/30 bg-[#119DA4]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#0C7E83]">
        <Terminal size={13} strokeWidth={2.5} />
        <span>QUIZ_MODE.INIT</span>
      </div>

      <h1 className="font-quiz-display text-3xl font-bold leading-tight tracking-tight text-[#16223A] sm:text-4xl">
        {topic}
      </h1>
      <p className="mt-3 text-[#5B6E8C]">
        Lock in and test what you actually retained. Wrong guesses cost nothing but bragging rights &mdash; skipped
        time doesn&apos;t.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#16223A]/8 bg-[#F7FAFB] p-4 text-center">
          <div className="font-quiz-mono text-2xl font-bold text-[#16223A]">{questionCount}</div>
          <div className="mt-1 text-xs text-[#5B6E8C]">Questions</div>
        </div>
        <div className="rounded-xl border border-[#16223A]/8 bg-[#F7FAFB] p-4 text-center">
          <div className="font-quiz-mono text-2xl font-bold text-[#16223A]">{secondsPerQuestion}s</div>
          <div className="mt-1 text-xs text-[#5B6E8C]">Per question</div>
        </div>
        <div className="rounded-xl border border-[#16223A]/8 bg-[#F7FAFB] p-4 text-center">
          <div className="font-quiz-mono text-2xl font-bold text-[#16223A]">{passScore}%</div>
          <div className="mt-1 text-xs text-[#5B6E8C]">To pass</div>
        </div>
      </div>

      <div className="mt-6 space-y-3 text-sm text-[#16223A]/80">
        <div className="flex items-center gap-3">
          <Zap size={16} className="shrink-0 text-[#119DA4]" />
          <span>Build a streak &mdash; consecutive correct answers rack up bonus points.</span>
        </div>
        <div className="flex items-center gap-3">
          <Target size={16} className="shrink-0 text-[#119DA4]" />
          <span>Every answer gets an instant explanation, right or wrong.</span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        onClick={onStart}
        disabled={loading}
        className="group mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-[#119DA4] py-3.5 font-quiz-display font-semibold text-white transition hover:bg-[#0C7E83] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Loading quiz..." : "Start quiz"}
        {!loading && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
      </button>
    </div>
  );
}
