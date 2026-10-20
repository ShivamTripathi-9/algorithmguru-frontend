import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ShieldCheck, KeyRound, Clock, ArrowLeft, AlertCircle, Smartphone } from "lucide-react";
import useAuthStore from "../../store/authStore";

const SESSION_DURATION_SECONDS = 300; // 5 minutes validity for tempToken

export default function TwoFactorVerifyForm() {
  const navigate = useNavigate();
  const verifyLogin2FA = useAuthStore((s) => s.verifyLogin2FA);
  const verifyBackupCodeLogin = useAuthStore((s) => s.verifyBackupCodeLogin);
  const cancelPendingLogin2FA = useAuthStore((s) => s.cancelPendingLogin2FA);
  const tempTokenCreatedAt = useAuthStore((s) => s.tempTokenCreatedAt);

  const [mode, setMode] = useState("totp"); // "totp" | "backup"
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [backupCode, setBackupCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(SESSION_DURATION_SECONDS);

  const inputsRef = useRef([]);
  const hasAutoSubmittedRef = useRef("");

  // 5-minute session countdown
  useEffect(() => {
    const computeRemaining = () => {
      if (!tempTokenCreatedAt) return SESSION_DURATION_SECONDS;
      const elapsed = Math.floor((Date.now() - tempTokenCreatedAt) / 1000);
      return Math.max(0, SESSION_DURATION_SECONDS - elapsed);
    };

    setSecondsRemaining(computeRemaining());

    const timer = setInterval(() => {
      const rem = computeRemaining();
      setSecondsRemaining(rem);
      if (rem <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [tempTokenCreatedAt]);

  const isExpired = secondsRemaining <= 0;
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

  const otp = digits.join("");

  const submitTotp = async (codeToVerify) => {
    if (submitting || isExpired) return;
    setSubmitting(true);
    try {
      await verifyLogin2FA(codeToVerify);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Invalid 6-digit code. Please try again.");
      setDigits(Array(6).fill(""));
      hasAutoSubmittedRef.current = "";
      inputsRef.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index, value) => {
    if (isExpired) return;
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);

    if (clean && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    const fullCode = next.join("");
    if (fullCode.length === 6 && hasAutoSubmittedRef.current !== fullCode) {
      hasAutoSubmittedRef.current = fullCode;
      submitTotp(fullCode);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    if (isExpired) return;
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();

    const next = Array(6).fill("");
    pasted.split("").forEach((ch, i) => (next[i] = ch));
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();

    if (pasted.length === 6 && hasAutoSubmittedRef.current !== pasted) {
      hasAutoSubmittedRef.current = pasted;
      submitTotp(pasted);
    }
  };

  const handleTotpSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter the full 6-digit code");
      return;
    }
    submitTotp(otp);
  };

  const handleBackupSubmit = async (e) => {
    e.preventDefault();
    const clean = backupCode.trim();
    if (!clean) {
      toast.error("Please enter your backup code");
      return;
    }

    setSubmitting(true);
    try {
      await verifyBackupCodeLogin(clean);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Invalid or already used backup code.");
    } finally {
      setSubmitting(false);
    }
  };

  const backToLogin = () => {
    cancelPendingLogin2FA();
    navigate("/login");
  };

  return (
    <section className="w-full px-0 lg:px-10">
      <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#119DA4]/10 px-3 py-1 text-xs font-semibold text-[#119DA4]">
            <ShieldCheck className="h-4 w-4" />
            2-Step Authentication
          </div>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A] sm:text-3xl">
            {mode === "totp" ? "Enter Authenticator Code" : "Use Backup Code"}
          </h2>

          <p className="mt-2 text-[14px] leading-6 text-[#5B6E8C]">
            {mode === "totp" ? (
              <>
                Enter the 6-digit code from <strong>Google Authenticator</strong>,{" "}
                <strong>Microsoft Authenticator</strong>, or your preferred 2FA app.
              </>
            ) : (
              "Enter one of the 8-character backup codes you saved during 2FA setup."
            )}
          </p>
        </div>

        {/* Expiry Warning or Timer Banner */}
        {isExpired ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-red-700 font-semibold text-sm">
              <AlertCircle className="h-5 w-5" />
              Session expired, please login again
            </div>
            <p className="mt-1 text-xs text-red-600">
              The 2FA temporary login token expired after 5 minutes for your security.
            </p>
            <button
              type="button"
              onClick={backToLogin}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Login
            </button>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="h-3.5 w-3.5 text-[#119DA4]" />
              Session expires in:
            </span>
            <span
              className={`font-mono font-semibold ${
                secondsRemaining < 60 ? "text-red-500 animate-pulse" : "text-[#16223A]"
              }`}
            >
              {formattedTime}
            </span>
          </div>
        )}

        {/* Authenticator App Badges (shown in TOTP mode) */}
        {mode === "totp" && !isExpired && (
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
              <Smartphone className="h-3.5 w-3.5 text-blue-500" />
              <span>Google Authenticator</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
              <Smartphone className="h-3.5 w-3.5 text-teal-600" />
              <span>Microsoft Authenticator</span>
            </div>
          </div>
        )}

        {/* Forms */}
        {!isExpired && (
          <>
            {mode === "totp" ? (
              <form className="mt-6 space-y-6" onSubmit={handleTotpSubmit}>
                <div>
                  <div
                    className="flex justify-between gap-2"
                    onPaste={handlePaste}
                  >
                    {digits.map((d, i) => (
                      <input
                        key={i}
                        ref={(el) => (inputsRef.current[i] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={d}
                        disabled={submitting}
                        onChange={(e) => handleDigitChange(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        autoFocus={i === 0}
                        className="h-12 w-11 rounded-xl border border-slate-300 text-center font-mono text-xl font-bold text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10 disabled:bg-slate-100"
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-center text-xs text-slate-400">
                    6-digit code will automatically verify once entered
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || otp.length !== 6}
                  className="h-12 w-full rounded-xl bg-[#16223A] font-semibold text-white transition hover:bg-[#1E2E4A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Verifying..." : "Verify Code"}
                </button>
              </form>
            ) : (
              <form className="mt-6 space-y-6" onSubmit={handleBackupSubmit}>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#16223A]">
                    Backup Code
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={backupCode}
                      onChange={(e) => setBackupCode(e.target.value.toUpperCase())}
                      placeholder="e.g. A1B2-C3D4"
                      autoFocus
                      disabled={submitting}
                      className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 font-mono text-base tracking-wider text-[#16223A] uppercase outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10 disabled:bg-slate-100"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Each backup code can only be used once.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !backupCode.trim()}
                  className="h-12 w-full rounded-xl bg-[#16223A] font-semibold text-white transition hover:bg-[#1E2E4A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Verifying Backup Code..." : "Verify & Login"}
                </button>
              </form>
            )}

            {/* Switch between TOTP and Backup Code */}
            <div className="mt-6 border-t border-slate-100 pt-5 text-center">
              {mode === "totp" ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode("backup");
                    setDigits(Array(6).fill(""));
                  }}
                  className="text-sm font-medium text-[#119DA4] hover:underline"
                >
                  Lost phone? Use a backup code
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode("totp");
                    setBackupCode("");
                  }}
                  className="text-sm font-medium text-[#119DA4] hover:underline"
                >
                  Have your authenticator app? Enter 6-digit code
                </button>
              )}
            </div>
          </>
        )}

        {/* Back to Login */}
        <p className="mt-6 text-center text-sm text-[#5B6E8C]">
          <button
            type="button"
            onClick={backToLogin}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-[#119DA4] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </button>
        </p>
      </div>
    </section>
  );
}
