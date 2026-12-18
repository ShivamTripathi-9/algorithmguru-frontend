import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Flame, ChevronLeft, Volume2, VolumeX } from "lucide-react";
import AnimatedBackground from "../components/home/AnimatedBackground";
import QuizIntro from "../components/quiz/QuizIntro";
import QuizQuestion from "../components/quiz/QuizQuestion";
import QuizResults from "../components/quiz/QuizResults";
import QuizTimerRing from "../components/quiz/QuizTimerRing";
import QuizProgressTrail from "../components/quiz/QuizProgressTrail";
import { getQuizForProject, normalizeQuizData } from "../data/quizzes";
import { getProgress, getProject, submitProjectQuiz, getProjectQuiz } from "../lib/api";
import { playTick, playSelect, playCorrect, playWrong, playBuzzer, playVictory } from "../lib/quizSounds";

const SECONDS_PER_QUESTION = 20;

export default function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(() => getQuizForProject(id));
  const [loadingQuiz, setLoadingQuiz] = useState(true);

  const passScore = quiz.passScore || 70;
  const total = quiz.questions?.length || 0;

  const [phase, setPhase] = useState("intro"); // intro | question | results
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);
  const [results, setResults] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [questionStartedAt, setQuestionStartedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [muted, setMuted] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [serverResult, setServerResult] = useState(null);
  const [resultError, setResultError] = useState("");

  const mutedRef = useRef(false);

  const safePlay = useCallback((fn) => {
    if (!mutedRef.current) fn();
  }, []);

  const toggleMuted = () => {
    setMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      return next;
    });
  };

  // Fetch project-specific quiz + metadata from backend DB and merge missing answers/explanations
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getProjectQuiz(id).catch((err) => {
        console.warn("Could not fetch DB quiz, using project default bank", err);
        return null;
      }),
      getProject(id).catch(() => null),
    ])
      .then(([quizData, projectMeta]) => {
        if (cancelled) return;
        const normalized = normalizeQuizData(quizData, id, projectMeta);
        setQuiz(normalized);
      })
      .finally(() => {
        if (!cancelled) setLoadingQuiz(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const secondsLeft =
    phase === "question" && !locked
      ? Math.max(0, SECONDS_PER_QUESTION - Math.floor(Math.max(0, now - questionStartedAt) / 1000))
      : SECONDS_PER_QUESTION;

  const hasClientAnswerKeys =
    total > 0 &&
    quiz.questions.every(
      (q) => Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options?.length ?? 0),
    );

  const lockAnswer = useCallback(
    (choiceIndex) => {
      if (locked) return;
      setLocked(true);
      setSelected(choiceIndex);
      setSelectedAnswers((prev) => ({ ...prev, [current]: choiceIndex }));
      safePlay(playSelect);

      const q = quiz.questions[current];
      const hasKey =
        Number.isInteger(q?.answer) && q.answer >= 0 && q.answer < (q.options?.length ?? 0);

      if (!hasKey) {
        setResults((prev) => ({ ...prev, [current]: null }));
        return;
      }

      const isCorrect = choiceIndex === q.answer;
      setResults((prev) => ({ ...prev, [current]: isCorrect }));

      if (isCorrect) {
        safePlay(playCorrect);
        const bonus = Math.max(0, Math.round(secondsLeft / 4));
        setScore((s) => s + 10 + bonus);
        setStreak((s) => {
          const next = s + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
      } else {
        safePlay(playWrong);
        setStreak(0);
      }
    },
    [locked, current, quiz.questions, secondsLeft, safePlay],
  );

  // Per-question countdown timer
  useEffect(() => {
    if (phase !== "question" || locked) return undefined;

    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);

      const elapsed = Math.floor(Math.max(0, currentNow - questionStartedAt) / 1000);
      const remaining = SECONDS_PER_QUESTION - elapsed;

      if (remaining <= 0) {
        clearInterval(timer);
        const q = quiz.questions[current];
        const hasKey =
          Number.isInteger(q?.answer) && q.answer >= 0 && q.answer < (q.options?.length ?? 0);

        setLocked(true);
        setSelected(-1);
        setResults((prev) => ({ ...prev, [current]: hasKey ? false : null }));
        setSelectedAnswers((prev) => ({ ...prev, [current]: -1 }));
        setStreak(0);
        safePlay(playWrong);
      } else if (remaining <= 5) {
        safePlay(playTick);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, current, locked, questionStartedAt, quiz.questions, safePlay]);

  const handleStart = () => {
    setResultError("");
    getProgress(id)
      .then((progress) => {
        if (!progress.stepsComplete) {
          setResultError("Finish all project steps before taking the quiz.");
          return;
        }
        const startedAt = Date.now();
        setQuestionStartedAt(startedAt);
        setNow(startedAt);
        setPhase("question");
        setCurrent(0);
      })
      .catch(() => setResultError("Could not verify project progress. Please try again."));
  };

  const applyServerReviewData = (submissionResult) => {
    if (!submissionResult) return;

    const serverCorrectList =
      submissionResult.correctAnswers || submissionResult.answers || submissionResult.key;
    const serverExplainList = submissionResult.explanations;
    const serverBreakdown = Array.isArray(submissionResult.results)
      ? submissionResult.results
      : Array.isArray(submissionResult.questions)
        ? submissionResult.questions
        : null;

    if (!serverCorrectList && !serverExplainList && !serverBreakdown) return;

    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) => {
        const item = serverBreakdown?.[idx];
        const rawAns =
          (Array.isArray(serverCorrectList) ? serverCorrectList[idx] : undefined) ??
          item?.answer ??
          item?.correctAnswer ??
          item?.correctIndex;
        const nextAnswer =
          Number.isInteger(rawAns) && rawAns >= 0 && rawAns < (q.options?.length ?? 0)
            ? rawAns
            : q.answer;
        const rawExplain =
          (Array.isArray(serverExplainList) ? serverExplainList[idx] : undefined) ??
          item?.explain ??
          item?.explanation;
        const nextExplain =
          typeof rawExplain === "string" && rawExplain.trim().length > 0
            ? rawExplain.trim()
            : q.explain;

        return {
          ...q,
          answer: nextAnswer,
          explain: nextExplain,
        };
      }),
    }));
  };

  const handleNext = async () => {
    if (current + 1 >= total) {
      const finalCorrect = Object.values(results).filter((v) => v === true).length;
      const pct = total > 0 ? Math.round((finalCorrect / total) * 100) : 0;
      if (hasClientAnswerKeys) {
        safePlay(pct >= passScore ? playVictory : playBuzzer);
      }
      setPhase("results");
      setSavingResult(true);
      setResultError("");
      try {
        const answers = quiz.questions.map((_, index) => selectedAnswers[index] ?? -1);
        const result = await submitProjectQuiz(id, answers);
        setServerResult(result ?? null);
        setCertificate(result?.certificate ?? null);
        applyServerReviewData(result);
        if (!hasClientAnswerKeys && result) {
          const serverPct = result.percentage ?? result.score ?? 0;
          const serverPassed =
            typeof result.passed === "boolean" ? result.passed : serverPct >= passScore;
          safePlay(serverPassed ? playVictory : playBuzzer);
        }
      } catch (error) {
        setResultError(error.message || "Couldn't save your quiz result.");
      } finally {
        setSavingResult(false);
      }
    } else {
      const nextStart = Date.now();
      setCurrent((c) => c + 1);
      setSelected(null);
      setLocked(false);
      setQuestionStartedAt(nextStart);
      setNow(nextStart);
    }
  };

  const handleRetake = () => {
    const resetNow = Date.now();
    setPhase("intro");
    setCurrent(0);
    setSelected(null);
    setLocked(false);
    setResults({});
    setSelectedAnswers({});
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setQuestionStartedAt(resetNow);
    setNow(resetNow);
    setServerResult(null);
    setCertificate(null);
    setResultError("");
  };

  const correctCount = Object.values(results).filter((v) => v === true).length;
  const question = quiz.questions?.[current];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F7FAFB]">
      <AnimatedBackground fadeTo="#F7FAFB" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 sm:py-12">
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate(`/projects/${id}`)}
            className="flex items-center gap-1.5 text-sm font-medium text-[#5B6E8C] transition hover:text-[#16223A]"
          >
            <ChevronLeft size={16} />
            Exit quiz
          </button>

          <div className="flex items-center gap-2">
            {phase === "question" && (
              <div className="font-quiz-mono flex items-center gap-2 rounded-full border border-[#16223A]/10 bg-white px-3 py-1.5 text-sm font-semibold text-[#16223A]">
                <Flame size={14} className={streak > 0 ? "text-[#119DA4]" : "text-[#16223A]/25"} />
                {streak}
                <span className="text-[#16223A]/25">|</span>
                <span className="text-[#119DA4]">{score}</span>
                <span className="text-[#16223A]/40">pts</span>
              </div>
            )}
            <button
              onClick={toggleMuted}
              className="rounded-full border border-[#16223A]/10 bg-white p-2 text-[#5B6E8C] transition hover:text-[#16223A]"
              aria-label={muted ? "Unmute sound" : "Mute sound"}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center">
          {phase === "intro" && (
            <QuizIntro
              topic={quiz.topic}
              questionCount={total}
              secondsPerQuestion={SECONDS_PER_QUESTION}
              passScore={passScore}
              loading={loadingQuiz}
              error={resultError}
              onStart={handleStart}
            />
          )}

          {phase === "question" && question && (
            <div className="w-full max-w-2xl">
              <div className="mb-8 flex items-center gap-4">
                <QuizProgressTrail total={total} current={current} results={results} />
                <QuizTimerRing secondsLeft={secondsLeft} totalSeconds={SECONDS_PER_QUESTION} />
              </div>

              <div className="rounded-2xl border border-[#16223A]/8 bg-white/90 p-6 shadow-[0_20px_60px_-24px_rgba(22,34,58,0.2)] backdrop-blur-sm sm:p-8">
                <QuizQuestion question={question} selected={selected} locked={locked} onSelect={lockAnswer} />

                {locked && (
                  <button
                    onClick={handleNext}
                    className="animate-quiz-pop mt-7 w-full rounded-lg bg-[#119DA4] py-3 font-quiz-display font-semibold text-white transition hover:bg-[#0C7E83]"
                  >
                    {current + 1 >= total ? "See results" : "Next question"}
                  </button>
                )}
              </div>
            </div>
          )}

          {phase === "results" && (
            <QuizResults
              projectId={id}
              questions={quiz.questions}
              selectedAnswers={selectedAnswers}
              correctCount={correctCount}
              total={total}
              bestStreak={bestStreak}
              passScore={passScore}
              saving={savingResult}
              certificate={certificate}
              serverResult={serverResult}
              resultError={resultError}
              onRetake={handleRetake}
            />
          )}
        </div>
      </div>
    </div>
  );
}
