import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  KeyRound,
  Clock,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import {
  DEFAULT_OTP_EXPIRY_SECONDS,
  useOtpCountdown,
} from "../../hooks/useOtpCountdown";
import OtpCodeInput from "./OtpCodeInput";

const RESEND_COOLDOWN_SECONDS = 30;

export default function TwoFactorVerifyForm({
  maskedEmail: maskedEmailProp,
  expiresInSeconds: expiresInSecondsProp,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const verifyLogin2FA = useAuthStore((s) => s.verifyLogin2FA);
  const verifyBackupCodeLogin = useAuthStore((s) => s.verifyBackupCodeLogin);
  const resendLogin2FA = useAuthStore((s) => s.resendLogin2FA);
  const cancelPendingLogin2FA = useAuthStore((s) => s.cancelPendingLogin2FA);
  const pendingMaskedEmail = useAuthStore((s) => s.pendingMaskedEmail);
  const pendingExpiresInSeconds = useAuthStore((s) => s.pendingExpiresInSeconds);
  const tempTokenCreatedAt = useAuthStore((s) => s.tempTokenCreatedAt);

  const maskedEmail = maskedEmailProp ?? pendingMaskedEmail;
  const expiresInSeconds =
    expiresInSecondsProp ??
    pendingExpiresInSeconds ??
    DEFAULT_OTP_EXPIRY_SECONDS;

  const [mode, setMode] = useState("email"); // "email" | "backup"
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [backupCode, setBackupCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);

  const inputsRef = useRef([]);
  const submittingRef = useRef(false);

  const { now, secondsRemaining, isExpired, formattedTime, totalMinutes } =
    useOtpCountdown(tempTokenCreatedAt, expiresInSeconds);

  const resendCooldown =
    resendAvailableAt > now
      ? Math.ceil((resendAvailableAt - now) / 1000)
      : 0;

  const otp = digits.join("");

  const submitCode = async (codeToVerify) => {
    if (submittingRef.current || isExpired) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await verifyLogin2FA(codeToVerify);
      toast.success("Welcome back!");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err.message || "Invalid 6-digit code. Please try again.");
      setDigits(Array(6).fill(""));
      inputsRef.current[0]?.focus();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (resending || resendCooldown > 0 || isExpired) return;
    setResending(true);
    try {
      const res = await resendLogin2FA();
      toast.success(
        res?.message || "A new verification code has been sent to your email."
      );
      setDigits(Array(6).fill(""));
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
      inputsRef.current[0]?.focus();
    } catch (err) {
      toast.error(
        err.message || "Could not resend verification code. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter the full 6-digit code");
      return;
    }
    submitCode(otp);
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
      navigate(redirectTo, { replace: true });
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
            {mode === "email" ? "Verify Your Login" : "Use Backup Code"}
          </h2>

          <p className="mt-2 text-[14px] leading-6 text-[#5B6E8C]">
            {mode === "email" ? (
              <>
                Enter the 6-digit code sent to your email
                {maskedEmail ? (
                  <>
                    {" "}
                    (<span className="font-semibold text-[#16223A]">{maskedEmail}</span>)
                  </>
                ) : null}
                .
              </>
            ) : (
              "Enter one of the 8-character backup codes you saved during 2FA setup."
            )}
          </p>
        </div>

        {/* Expiry Warning or Timer Banner */}
        {isExpired ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-red-700">
              <AlertCircle className="h-5 w-5" />
              Session expired, please login again
            </div>
            <p className="mt-1 text-xs text-red-600">
              Your verification code expired after {totalMinutes} minutes for your security.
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
              Code expires in:
            </span>
            <span
              className={`font-mono font-semibold ${
                secondsRemaining < 60
                  ? "animate-pulse text-red-500"
                  : "text-[#16223A]"
              }`}
            >
              {formattedTime}
            </span>
          </div>
        )}

        {/* Forms */}
        {!isExpired && (
          <>
            {mode === "email" ? (
              <form className="mt-6 space-y-5" onSubmit={handleOtpSubmit}>
                <div>
                  <OtpCodeInput
                    digits={digits}
                    onChange={setDigits}
                    onComplete={submitCode}
                    disabled={submitting}
                    autoFocus
                    inputRef={inputsRef}
                  />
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

                <div className="flex items-center justify-center gap-1.5 text-sm text-[#5B6E8C]">
                  <span>Didn&apos;t receive the code?</span>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resending || resendCooldown > 0}
                    className="inline-flex items-center gap-1 font-semibold text-[#119DA4] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
                    />
                    {resending
                      ? "Sending..."
                      : resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : "Resend code"}
                  </button>
                </div>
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
                      className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 font-mono text-base uppercase tracking-wider text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10 disabled:bg-slate-100"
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

            {/* Switch between Email Code and Backup Code */}
            <div className="mt-6 border-t border-slate-100 pt-5 text-center">
              {mode === "email" ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode("backup");
                    setDigits(Array(6).fill(""));
                  }}
                  className="text-sm font-medium text-[#119DA4] hover:underline"
                >
                  Can&apos;t access your email? Use a backup code
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode("email");
                    setBackupCode("");
                  }}
                  className="text-sm font-medium text-[#119DA4] hover:underline"
                >
                  Use email verification code instead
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
