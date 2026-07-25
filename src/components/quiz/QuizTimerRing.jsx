export default function QuizTimerRing({ secondsLeft, totalSeconds }) {
  const size = 64;
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, secondsLeft / totalSeconds));
  const offset = circumference * (1 - pct);
  const critical = secondsLeft <= 5;

  return (
    <div
      className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${
        critical ? "animate-quiz-ring-pulse" : ""
      }`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#16223A14"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={critical ? "#E1523D" : "#119DA4"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s ease" }}
        />
      </svg>
      <span
        className={`font-quiz-mono absolute text-sm font-bold ${
          critical ? "text-[#E1523D]" : "text-[#16223A]"
        }`}
      >
        {secondsLeft}
      </span>
    </div>
  );
}