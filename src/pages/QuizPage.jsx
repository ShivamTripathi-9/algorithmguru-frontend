import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Flame, ChevronLeft, Volume2, VolumeX } from "lucide-react";
import AnimatedBackground from "../components/home/AnimatedBackground";
import QuizIntro from "../components/quiz/QuizIntro";
import QuizQuestion from "../components/quiz/QuizQuestion";
import QuizResults from "../components/quiz/QuizResults";
import QuizTimerRing from "../components/quiz/QuizTimerRing";
import QuizProgressTrail from "../components/quiz/QuizProgressTrail";
import { getQuizForProject } from "../data/quizzes";
import { getProgress, submitProjectQuiz, getProjectQuiz } from "../lib/api";
import { playTick, playSelect, playCorrect, playWrong, playBuzzer, playVictory } from "../lib/quizSounds";

const SECONDS_PER_QUESTION = 20;

export default function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Dynamic quiz state initialized with fast fallback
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
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_QUESTION);
  const [muted, setMuted] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [resultError, setResultError] = useState("");

  const timerRef = useRef(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  // 1. Fetch project-specific quiz from backend DB
  useEffect(() => {
    let cancelled = false;
    setLoadingQuiz(true);

    getProjectQuiz(id)
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.questions) && data.questions.length > 0) {
          setQuiz(data);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch DB quiz, using project default bank", err);
      })
      .finally(() => {
        if (!cancelled) setLoadingQuiz(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const safePlay = (fn) => {
    if (!mutedRef.current) fn();
  };

  const lockAnswer = useCallback(
    (choiceIndex) => {
      if (locked) return;
      clearInterval(timerRef.current);
      setLocked(true);
      setSelected(choiceIndex);
      setSelectedAnswers((prev) => ({ ...prev, [current]: choiceIndex }));
      safePlay(playSelect);

      const isCorrect = choiceIndex === quiz.questions[current]?.answer;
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
    [locked, current, quiz.questions, secondsLeft],
  );

  // Timer per question
  useEffect(() => {
    if (phase !== "question" || locked) return;

    setSecondsLeft(SECONDS_PER_QUESTION);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          setLocked(true);
          setResults((prev) => ({ ...prev, [current]: false }));
          setSelectedAnswers((prev) => ({ ...prev, [current]: -1 }));
          setStreak(0);
          safePlay(playWrong);
          return 0;
        }
        if (s <= 6) safePlay(playTick);
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [phase, current, locked]);

  const handleStart = () => {
    setResultError("");
    getProgress(id)
      .then((progress) => {
        if (!progress.stepsComplete) {
          setResultError("Finish all project steps before taking the quiz.");
          return;
        }
        setPhase("question");
        setCurrent(0);
      })
      .catch(() => setResultError("Could not verify project progress. Please try again."));
  };

  const handleNext = async () => {
    if (current + 1 >= total) {
      const finalCorrect = Object.values(results).filter(Boolean).length;
      const pct = Math.round((finalCorrect / total) * 100);
      safePlay(pct >= passScore ? playVictory : playBuzzer);
      setPhase("results");
      setSavingResult(true);
      setResultError("");
      try {
        const answers = quiz.questions.map((_, index) => selectedAnswers[index] ?? -1);
        const result = await submitProjectQuiz(id, answers);
        setCertificate(result.certificate ?? null);
      } catch (error) {
        setResultError(error.message || "Couldn't save your quiz result.");
      } finally {
        setSavingResult(false);
      }
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
      setLocked(false);
    }
  };

  const handleRetake = () => {
    setPhase("intro");
    setCurrent(0);
    setSelected(null);
    setLocked(false);
    setResults({});
    setSelectedAnswers({});
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCertificate(null);
    setResultError("");
  };

  const correctCount = Object.values(results).filter(Boolean).length;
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
              onClick={() => setMuted((m) => !m)}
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
              correctCount={correctCount}
              total={total}
              bestStreak={bestStreak}
              passScore={passScore}
              saving={savingResult}
              certificate={certificate}
              resultError={resultError}
              onRetake={handleRetake}
            />
          )}
        </div>
      </div>
    </div>
  );
}
