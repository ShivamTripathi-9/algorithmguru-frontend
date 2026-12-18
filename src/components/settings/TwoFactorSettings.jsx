import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  AlertCircle,
  Clock,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import * as api from "../../lib/api";
import {
  DEFAULT_OTP_EXPIRY_SECONDS,
  extractTwoFactorMeta,
  useOtpCountdown,
} from "../../hooks/useOtpCountdown";
import OtpCodeInput from "../auth/OtpCodeInput";
import BackupCodesPanel from "../auth/BackupCodesPanel";

const RESEND_COOLDOWN_SECONDS = 30;

export default function TwoFactorSettings() {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [status, setStatus] = useState({
    is2FAEnabled: false,
    enabledAt: null,
    remainingBackupCodes: 0,
  });

  // Setup Modal State
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupStep, setSetupStep] = useState("SETUP"); // "SETUP" | "BACKUP_CODES"
  const [setupLoading, setSetupLoading] = useState(false);
  const [setupData, setSetupData] = useState(null);
  const [codeSentAt, setCodeSentAt] = useState(null);
  const [resending, setResending] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [setupDigits, setSetupDigits] = useState(Array(6).fill(""));
  const [setupVerifying, setSetupVerifying] = useState(false);
  const [backupCodes, setBackupCodes] = useState([]);

  const setupInputsRef = useRef([]);
  const verifyingRef = useRef(false);

  const applyStatusResponse = (res) => {
    if (!res) return;
    setStatus({
      is2FAEnabled: Boolean(res.is2FAEnabled),
      enabledAt: res.enabledAt || null,
      remainingBackupCodes: res.remainingBackupCodes ?? 0,
    });
  };

  const refreshStatus = async () => {
    setLoadingStatus(true);
    try {
      const res = await api.getTwoFactorStatus();
      applyStatusResponse(res);
    } catch {
      // Ignore if endpoint fails or user unauthenticated
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    api
      .getTwoFactorStatus()
      .then((res) => {
        if (!cancelled) applyStatusResponse(res);
      })
      .catch(() => {
        // Ignore if endpoint fails or user unauthenticated
      })
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const { maskedEmail, expiresInSeconds } = extractTwoFactorMeta(setupData, {
    expiresInSeconds: DEFAULT_OTP_EXPIRY_SECONDS,
  });

  const { now, secondsRemaining, isExpired, formattedTime, totalMinutes } =
    useOtpCountdown(showSetupModal ? codeSentAt : null, expiresInSeconds);

  const resendCooldown =
    resendAvailableAt > now
      ? Math.ceil((resendAvailableAt - now) / 1000)
      : 0;

  // --- Setup Flow ---
  const handleStartSetup = async () => {
    setShowSetupModal(true);
    setSetupStep("SETUP");
    setSetupDigits(Array(6).fill(""));
    setSetupData(null);
    setCodeSentAt(null);
    setSetupLoading(true);

    try {
      const data = await api.setup2FA();
      setSetupData(data);
      setCodeSentAt(Date.now());
    } catch (err) {
      toast.error(err.message || "Failed to start 2FA setup");
      setShowSetupModal(false);
    } finally {
      setSetupLoading(false);
    }
  };

  const handleResendSetupCode = async () => {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    try {
      const data = setupData?.tempToken
        ? await api.resendTwoFactorCode({ tempToken: setupData.tempToken })
        : await api.setup2FA();
      setSetupData((prev) => ({ ...prev, ...data }));
      setCodeSentAt(Date.now());
      setSetupDigits(Array(6).fill(""));
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
      toast.success(
        data?.message || "A new verification code has been sent to your email."
      );
      setupInputsRef.current[0]?.focus();
    } catch (err) {
      toast.error(
        err.message || "Could not resend verification code. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  const handleVerifySetup = async (token) => {
    if (verifyingRef.current || isExpired) return;
    verifyingRef.current = true;
    setSetupVerifying(true);

    try {
      const res = await api.confirmTwoFactorSetup(token);
      toast.success(res?.message || "2FA verified successfully!");
      if (res?.backupCodes && Array.isArray(res.backupCodes)) {
        setBackupCodes(res.backupCodes);
        setSetupStep("BACKUP_CODES");
      } else {
        setShowSetupModal(false);
        refreshStatus();
      }
    } catch (err) {
      toast.error(
        err.message || "Incorrect verification code. Please check your email."
      );
      setSetupDigits(Array(6).fill(""));
      setupInputsRef.current[0]?.focus();
    } finally {
      verifyingRef.current = false;
      setSetupVerifying(false);
    }
  };

  const handleFinishSetup = () => {
    setShowSetupModal(false);
    refreshStatus();
    toast.success("Two-Factor Authentication is active!");
  };

  const setupOtp = setupDigits.join("");

  return (
    <div className="mt-8 border-t border-slate-100 pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-[#16223A]">
              Two-Factor Authentication (2FA)
            </h3>
            {!loadingStatus && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  status.is2FAEnabled
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-slate-200 bg-slate-100 text-slate-600"
                }`}
              >
                {status.is2FAEnabled ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Enabled
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5 text-slate-500" />
                    Disabled
                  </>
                )}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#5B6E8C]">
            Protect your account by requiring a 6-digit verification code sent
            to your email upon login.
          </p>

          {status.is2FAEnabled && (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              {status.enabledAt && (
                <span>
                  Enabled on:{" "}
                  <strong>
                    {new Date(status.enabledAt).toLocaleDateString()}
                  </strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                <KeyRound className="h-3 w-3 text-[#119DA4]" />
                {status.remainingBackupCodes} backup codes remaining
              </span>
            </div>
          )}
        </div>

        <div className="shrink-0">
          {loadingStatus ? (
            <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
          ) : status.is2FAEnabled ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Active (Mandatory)
            </span>
          ) : (
            <button
              type="button"
              onClick={handleStartSetup}
              className="inline-flex items-center gap-2 rounded-xl bg-[#16223A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E2E4A]"
            >
              <Lock className="h-4 w-4" />
              Enable 2FA
            </button>
          )}
        </div>
      </div>

      {/* SETUP MODAL */}
      {showSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={() => setShowSetupModal(false)}
              className="absolute right-5 top-5 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            {setupStep === "SETUP" ? (
              <>
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#119DA4]/10 px-3 py-1 text-xs font-semibold text-[#119DA4]">
                    <ShieldCheck className="h-4 w-4" />
                    2FA Setup
                  </div>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A]">
                    Verify Your Email
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#5B6E8C]">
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

                {setupLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#119DA4]" />
                    <p className="mt-3 text-xs text-slate-500">
                      Sending verification code to your email...
                    </p>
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
                          Your verification code expired after {totalMinutes}{" "}
                          minutes. Request a new code to continue.
                        </p>
                        <button
                          type="button"
                          onClick={handleResendSetupCode}
                          disabled={resending}
                          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${
                              resending ? "animate-spin" : ""
                            }`}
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

                        <div className="mt-5">
                          <label className="mb-1.5 block text-xs font-semibold text-[#16223A]">
                            Verification Code
                          </label>
                          <OtpCodeInput
                            digits={setupDigits}
                            onChange={setSetupDigits}
                            onComplete={handleVerifySetup}
                            disabled={setupVerifying}
                            autoFocus
                            inputRef={setupInputsRef}
                            inputClassName="h-11 w-11 text-lg"
                          />

                          <button
                            type="button"
                            disabled={setupVerifying || setupOtp.length !== 6}
                            onClick={() => handleVerifySetup(setupOtp)}
                            className="mt-4 h-11 w-full rounded-xl bg-[#16223A] text-sm font-semibold text-white transition hover:bg-[#1E2E4A] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {setupVerifying
                              ? "Verifying..."
                              : "Verify & Enable 2FA"}
                          </button>

                          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#5B6E8C]">
                            <span>Didn&apos;t receive the code?</span>
                            <button
                              type="button"
                              onClick={handleResendSetupCode}
                              disabled={resending || resendCooldown > 0}
                              className="inline-flex items-center gap-1 font-semibold text-[#119DA4] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${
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
                        </div>
                      </>
                    )}
                  </>
                )}
              </>
            ) : (
              <BackupCodesPanel
                backupCodes={backupCodes}
                onDone={handleFinishSetup}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
