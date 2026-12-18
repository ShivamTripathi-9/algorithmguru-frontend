import { useRef } from "react";

/**
 * 6-digit numeric OTP input group with paste support, keyboard navigation,
 * and automatic completion callback.
 */
export default function OtpCodeInput({
  digits,
  onChange,
  onComplete,
  disabled = false,
  autoFocus = false,
  inputRef,
  focusRingClass = "focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10",
  inputClassName = "h-12 w-11 text-xl",
}) {
  const internalRef = useRef([]);
  const refs = inputRef || internalRef;

  const handleDigitChange = (index, rawValue) => {
    if (disabled) return;
    const clean = rawValue.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    onChange(next);

    if (clean && index < 5) {
      refs.current[index + 1]?.focus();
    }

    const fullCode = next.join("");
    if (clean && fullCode.length === 6 && onComplete) {
      onComplete(fullCode);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    if (disabled) return;
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();

    const next = Array(6).fill("");
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    onChange(next);
    refs.current[Math.min(pasted.length, 5)]?.focus();

    if (pasted.length === 6 && onComplete) {
      onComplete(pasted);
    }
  };

  return (
    <div className="flex justify-between gap-2" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleDigitChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          autoFocus={autoFocus && i === 0}
          className={`rounded-xl border border-slate-300 text-center font-mono font-bold text-[#16223A] outline-none transition disabled:bg-slate-100 ${inputClassName} ${focusRingClass}`}
        />
      ))}
    </div>
  );
}
