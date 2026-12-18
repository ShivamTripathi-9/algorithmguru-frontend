const SIZE_MAP = {
  sm: { icon: "h-7 w-7", title: "text-sm", sub: "text-[9px]" },
  md: { icon: "h-9 w-9", title: "text-base", sub: "text-[11px]" },
  lg: { icon: "h-10 w-10", title: "text-lg", sub: "text-xs" },
};

export function BrandMark({
  className = "h-9 w-9",
  surface = "light",
  decorative = true,
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      className={`shrink-0 ${
        surface === "dark" ? "rounded-[22%] ring-1 ring-white/20" : ""
      } ${className}`}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "AlgorithmGuru logo"}
    >
      <rect width="100" height="100" rx="22" fill="#16223A" />

      {/* Vibrant Teal G */}
      <path
        d="M46 31.5 C51.5 24 60 20.5 68.5 21.5 C77.5 22.5 84.5 27 87.5 32.5 L78.5 40 C75.5 35.5 71 33 65.5 33 C57 33 51.5 39.5 51.5 49.5 C51.5 59.5 57.5 66 66 66 C71.5 66 75.5 63 76.5 57.5 L76.5 55.5 L68.3 55.5 L73.3 50 L68.3 44.5 L88 44.5 L88 71.5 C83 76 75.5 78.5 66.5 78.5 C57 78.5 49 74 44.5 66 Z"
        fill="#119DA4"
      />

      {/* A right leg (folded back plane) */}
      <path d="M36.75 36.5 L42.5 22.5 L62.5 77.5 L51 77.5 Z" fill="#FFFFFF" />
      <path d="M36.75 36.5 L42.5 22.5 L50.5 44.5 L39.5 44.5 Z" fill="#E2E8F0" />

      {/* Sweeping Mint Crossbar Ribbon with arrow tip */}
      <path
        d="M29.5 52 C39 45.5 49 44.5 58.5 44.5 L63.5 50 L58.5 55.5 C48 55.5 36.5 58.5 25.5 67.5 Z"
        fill="#7DE3E7"
      />
      <path
        d="M29.5 52 C32.5 50 35 48.8 37.5 48 L34.5 59.5 C31.5 61.5 28.5 64 25.5 67.5 Z"
        fill="#45C8CF"
        opacity="0.55"
      />

      {/* A left leg (front plane) */}
      <path d="M11 77.5 L31 22.5 L42.5 22.5 L22.5 77.5 Z" fill="#FFFFFF" />

      {/* Second forward chevron (>>) */}
      <path
        d="M61.5 44.5 L66.5 50 L61.5 55.5 L65.5 55.5 L70.5 50 L65.5 44.5 Z"
        fill="#7DE3E7"
      />

      {/* Warm Gold square node inside G crossbar */}
      <rect x="76" y="48" width="4.2" height="4.2" rx="0.8" fill="#F59E0B" />
    </svg>
  );
}

export default function BrandLogo({
  size = "md",
  surface = "light",
  showWordmark = true,
  title = "AlgorithmGuru",
  subtitle = null,
  className = "",
  wordmarkClassName = "",
  subtitleClassName = "",
}) {
  const styles = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark
        className={styles.icon}
        surface={surface}
        decorative={showWordmark}
      />
      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span
            className={`font-semibold tracking-tight ${styles.title} ${
              surface === "dark" ? "text-white" : "text-[#16223A]"
            } ${wordmarkClassName}`}
          >
            {title}
          </span>
          {subtitle && (
            <span
              className={`${styles.sub} ${
                surface === "dark" ? "text-white/60" : "text-[#5B6E8C]"
              } ${subtitleClassName}`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
