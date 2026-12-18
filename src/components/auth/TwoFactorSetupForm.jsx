import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertCircle, Clock, RefreshCw, ShieldCheck } from "lucide-react";
import * as api from "../../lib/api";
import {
  DEFAULT_OTP_EXPIRY_SECONDS,
  extractTwoFactorMeta,
  useOtpCountdown,
} from "../../hooks/useOtpCountdown";
import OtpCodeInput from "./OtpCodeInput";
import BackupCodesPanel from "./BackupCodesPanel";

const RESEND_COOLDOWN_SECONDS = 30;

export default function TwoFactorSetupForm() {
  const navigate = useNavigate();

  const [setupData, setSetupData] = useState(null);
  const [codeSentAt, setCodeSentAt] = useState(null);
  const [loadingSetup, setLoadingSetup] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [resending, setResending] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);

  const [step, setStep] = useState("VERIFY"); // "VERIFY" | "BACKUP_CODES"
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [submitting, setSubmitting] = useState(false);
  const [backupCodes, setBackupCodes] = useState([]);

  const inputsRef = useRef([]);
  const submittingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    api
      .setup2FA()
      .then((data) => {
        if (cancelled) return;
        setSetupData(data);
        setCodeSentAt(Date.now());
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || "Could not start 2FA setup");
      })
      .finally(() => {
        if (!cancelled) setLoadingSetup(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const { maskedEmail, expiresInSeconds } = extractTwoFactorMeta(setupData, {
    expiresInSeconds: DEFAULT_OTP_EXPIRY_SECONDS,
  });

  const { now, secondsRemaining, isExpired, formattedTime, totalMinutes } =
    useOtpCountdown(codeSentAt, expiresInSeconds);

  const resendCooldown =
    resendAvailableAt > now
      ? Math.ceil((resendAvailableAt - now) / 1000)
      : 0;

  const confirmSetup = async (token) => {
    if (submittingRef.current || isExpired) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.confirmTwoFactorSetup(token);
      toast.success(res?.message || "2FA successfully enabled!");
      if (res?.backupCodes && Array.isArray(res.backupCodes)) {
        setBackupCodes(res.backupCodes);
        setStep("BACKUP_CODES");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(
        err.message || "Incorrect verification code. Please check your email."
      );
      setDigits(Array(6).fill(""));
      inputsRef.current[0]?.focus();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    try {
      const data = setupData?.tempToken
        ? await api.resendTwoFactorCode({ tempToken: setupData.tempToken })
        : await api.setup2FA();
      setSetupData((prev) => ({ ...prev, ...data }));
      setCodeSentAt(Date.now());
      setDigits(Array(6).fill(""));
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
      toast.success(
        data?.message || "A new verification code has been sent to your email."
      );
      inputsRef.current[0]?.focus();
    } catch (err) {
      toast.error(
        err.message || "Could not resend verification code. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  const otp = digits.join("");

  return (
    <section className="w-full px-0 lg:px-10">
      <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        {step === "VERIFY" ? (
          <>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#119DA4]/10 px-3 py-1 text-xs font-semibold text-[#119DA4]">
                <ShieldCheck className="h-4 w-4" />
                Security Setup
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A] sm:text-3xl">
                Enable Two-Factor Authentication
              </h2>

              <p className="mt-2 text-[14px] leading-6 text-[#5B6E8C]">
                Enter the 6-digit code sent to your email
                {maskedEmail ? (
                  <>
                    {" "}
                    (<span className="font-semibold text-[#16223A]">{maskedEmail}</span>)
                  </>
                ) : null}
                .
              </p>
            </div>

            {loadingSetup ? (
              <div className="mt-10 flex flex-col items-center justify-center py-10">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#119DA4]" />
                <p className="mt-3 text-xs text-slate-500">
                  Sending verification code to your email...
                </p>
              </div>
            ) : loadError ? (
              <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                <div className="font-semibold">Setup Error</div>
                <div className="mt-1 text-xs">{loadError}</div>
              </div>
            ) : (
              <>
                {isExpired ? (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm font-semibold text-red-700">
                      <AlertCircle className="h-5 w-5" />
                      Verification code expired
                    </div>
                    <p className="mt-1 text-xs text-red-600">
                      Your verification code expired after {totalMinutes} minutes.
                      Request a new code to continue.
                    </p>
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={resending}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
                      />
                      {resending ? "Sending..." : "Resend code"}
                    </button>
                  </div>
                ) : (
                  <>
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

                    <form
                      className="mt-6 space-y-5"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (otp.length !== 6) {
                          toast.error("Enter the 6-digit code");
                          return;
                        }
                        confirmSetup(otp);
                      }}
                    >
                      <div>
                        <label className="mb-2 block text-sm font-medium text-[#16223A]">
                          Verification Code
                        </label>
                        <OtpCodeInput
                          digits={digits}
                          onChange={setDigits}
                          onComplete={confirmSetup}
                          disabled={submitting}
                          autoFocus
                          inputRef={inputsRef}
                        />
                        <p className="mt-2 text-center text-xs text-slate-400">
                          Auto-verifies upon entering 6 digits
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting || otp.length !== 6}
                        className="h-12 w-full rounded-xl bg-[#16223A] font-semibold text-white transition hover:bg-[#1E2E4A] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? "Verifying..." : "Verify & Activate 2FA"}
                      </button>

                      <div className="flex items-center justify-center gap-1.5 text-sm text-[#5B6E8C]">
                        <span>Didn&apos;t receive the code?</span>
                        <button
                          type="button"
                          onClick={handleResend}
                          disabled={resending || resendCooldown > 0}
                          className="inline-flex items-center gap-1 font-semibold text-[#119DA4] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${
                              resending ? "animate-spin" : ""
                            }`}
                          />
                          {resending
                            ? "Sending..."
                            : resendCooldown > 0
                              ? `Resend in ${resendCooldown}s`
                              : "Resend code"}
                        </button>
                      </div>
                    </form>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="mt-4 w-full text-center text-sm text-[#94A3B8] transition hover:text-[#5B6E8C]"
                >
                  Skip for now
                </button>
              </>
            )}
          </>
        ) : (
          <BackupCodesPanel
            backupCodes={backupCodes}
            onDone={() => {
              toast.success("Two-Factor Authentication is active!");
              navigate("/dashboard");
            }}
            showArrow
          />
        )}
      </div>
    </section>
  );
}
