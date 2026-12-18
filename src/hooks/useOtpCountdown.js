import { useEffect, useState } from "react";

export const DEFAULT_OTP_EXPIRY_SECONDS = 600;

/**
 * Normalizes masked email and expiry duration from 2FA API responses.
 */
export function extractTwoFactorMeta(data, fallback = {}) {
  const maskedEmail =
    data?.maskedEmail || data?.email || fallback.maskedEmail || null;
  const expiresInSeconds =
    typeof data?.expiresInSeconds === "number" && data.expiresInSeconds > 0
      ? data.expiresInSeconds
      : fallback.expiresInSeconds || DEFAULT_OTP_EXPIRY_SECONDS;
  return { maskedEmail, expiresInSeconds };
}

/**
 * Formats seconds as MM:SS (e.g., 600 -> "10:00").
 */
export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}

/**
 * Tracks remaining OTP validity seconds without calling setState synchronously
 * inside an effect body.
 */
export function useOtpCountdown(startedAt, durationSeconds = DEFAULT_OTP_EXPIRY_SECONDS) {
  const [now, setNow] = useState(() => Date.now());

  const totalDuration =
    typeof durationSeconds === "number" && durationSeconds > 0
      ? durationSeconds
      : DEFAULT_OTP_EXPIRY_SECONDS;

  const elapsed = startedAt ? Math.floor(Math.max(0, now - startedAt) / 1000) : 0;
  const secondsRemaining = Math.max(0, totalDuration - elapsed);
  const isExpired = Boolean(startedAt) && secondsRemaining <= 0;

  useEffect(() => {
    if (!startedAt || isExpired) return undefined;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [startedAt, isExpired]);

  return {
    now,
    secondsRemaining,
    isExpired,
    formattedTime: formatCountdown(secondsRemaining),
    totalMinutes: Math.max(1, Math.round(totalDuration / 60)),
  };
}
