import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  Copy,
  Check,
  Download,
  Smartphone,
  KeyRound,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import * as api from "../../lib/api";

export default function TwoFactorSetupForm() {
  const navigate = useNavigate();

  // Setup state
  const [setupData, setSetupData] = useState(null);
  const [loadingSetup, setLoadingSetup] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Form & step state
  const [step, setStep] = useState("VERIFY"); // "VERIFY" | "BACKUP_CODES"
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [submitting, setSubmitting] = useState(false);
  const [backupCodes, setBackupCodes] = useState([]);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedAllCodes, setCopiedAllCodes] = useState(false);

  const inputsRef = useRef([]);
  const autoSubmittedRef = useRef("");

  useEffect(() => {
    let cancelled = false;

    api
      .setup2FA()
      .then((data) => {
        if (cancelled) return;
        setSetupData(data);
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

  const copySecret = () => {
    if (!setupData?.secret) return;
    navigator.clipboard.writeText(setupData.secret);
    setCopiedKey(true);
    toast.success("Secret key copied to clipboard");
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyAllCodes = () => {
    if (!backupCodes.length) return;
    const text = backupCodes.join("\n");
    navigator.clipboard.writeText(text);
    setCopiedAllCodes(true);
    toast.success("All 10 backup codes copied to clipboard");
    setTimeout(() => setCopiedAllCodes(false), 2000);
  };

  const handleDownloadCodes = () => {
    if (!backupCodes.length) return;
    const content = `AlgorithmGuru 2FA Backup Recovery Codes\nGenerated: ${new Date().toLocaleString()}\n\nKeep these codes in a safe place. Each code can only be used once if you lose access to your authenticator app.\n\n${backupCodes.join(
      "\n"
    )}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `algorithmguru-backup-codes-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Backup codes downloaded as .txt");
  };

  const confirmSetup = async (token) => {
    if (submitting) return;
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
      toast.error(err.message || "Incorrect verification code. Please check your app.");
      setDigits(Array(6).fill(""));
      autoSubmittedRef.current = "";
      inputsRef.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);

    if (clean && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    const full = next.join("");
    if (full.length === 6 && autoSubmittedRef.current !== full) {
      autoSubmittedRef.current = full;
      confirmSetup(full);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();

    const next = Array(6).fill("");
    pasted.split("").forEach((ch, i) => (next[i] = ch));
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();

    if (pasted.length === 6 && autoSubmittedRef.current !== pasted) {
      autoSubmittedRef.current = pasted;
      confirmSetup(pasted);
    }
  };

  const otp = digits.join("");
  const qrImage = setupData?.qrCodeUrl || setupData?.qrCodeDataUrl;

  return (
    <section className="w-full px-0 lg:px-10">
      <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        {step === "VERIFY" ? (
          <>
            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#119DA4]/10 px-3 py-1 text-xs font-semibold text-[#119DA4]">
                <ShieldCheck className="h-4 w-4" />
                Security Setup
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A] sm:text-3xl">
                Enable Two-Factor Authentication
              </h2>

              <p className="mt-2 text-[14px] leading-6 text-[#5B6E8C]">
                Follow the quick steps below to connect your authenticator app without any manual typing.
              </p>
            </div>

            {/* Instruction Banner */}
            <div className="mt-3.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-950">
                    Scan from INSIDE your Authenticator app (Not phone camera)
                  </p>
                  <p className="mt-1 text-amber-800 leading-relaxed">
                    1. Open <strong>Google Authenticator</strong> or <strong>Microsoft Authenticator</strong>.<br />
                    2. Tap the <strong>+ (Plus)</strong> button &rarr; select <strong>Scan a QR code</strong>.<br />
                    <span className="text-[11px] text-amber-700">
                      (Note: Scanning with your phone's normal camera triggers Samsung Pass / manual entry prompts).
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* App Choice Badges */}
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-medium">
                <Smartphone className="h-3.5 w-3.5 text-blue-500" />
                Google Authenticator
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-medium">
                <Smartphone className="h-3.5 w-3.5 text-teal-600" />
                Microsoft Authenticator
              </span>
            </div>

            {loadingSetup ? (
              <div className="mt-10 flex flex-col items-center justify-center py-10">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#119DA4]" />
                <p className="mt-3 text-xs text-slate-500">Generating your secure 2FA QR code...</p>
              </div>
            ) : loadError ? (
              <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                <div className="font-semibold">Setup Error</div>
                <div className="mt-1 text-xs">{loadError}</div>
              </div>
            ) : (
              <>
                {/* QR Code */}
                {qrImage && (
                  <div className="mt-6 flex flex-col items-center">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-inner">
                      <img
                        src={qrImage}
                        alt="2FA QR Code"
                        className="h-48 w-48 sm:h-52 sm:w-52"
                      />
                    </div>
                    <p className="mt-2 text-center text-xs text-[#5B6E8C]">
                      Scan with your authenticator camera or import tool
                    </p>
                  </div>
                )}

                {/* Manual Key Fallback */}
                {setupData?.secret && (
                  <div className="mt-6">
                    <p className="mb-2 text-xs font-medium text-[#16223A]">
                      Can&apos;t scan? Enter this key manually:
                    </p>
                    <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-[#16223A]">
                      <span className="truncate pr-2 font-semibold tracking-wider">
                        {setupData.secret}
                      </span>
                      <button
                        type="button"
                        onClick={copySecret}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-[#119DA4] shadow-sm hover:bg-slate-100"
                      >
                        {copiedKey ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Key
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* 6-Digit Verification Code */}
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
                      Enter 6-digit code from your app
                    </label>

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
                          className="h-12 w-11 rounded-xl border border-slate-300 text-center font-mono text-xl font-bold text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10 disabled:bg-slate-100"
                        />
                      ))}
                    </div>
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
                </form>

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
          /* STEP 2: BACKUP CODES SCREEN */
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
              <KeyRound className="h-4 w-4" />
              Recovery Access
            </div>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A]">
              Save Your Backup Codes
            </h2>

            <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-5 text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <strong>Important:</strong> Save these 10 recovery codes in a safe place. If
                  you ever lose your phone, you can use these codes to log in. Each code can be
                  used only once.
                </div>
              </div>
            </div>

            {/* Codes Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {backupCodes.map((code, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center font-mono text-sm font-semibold tracking-wider text-[#16223A] shadow-xs"
                >
                  {code}
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopyAllCodes}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {copiedAllCodes ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Copied All!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-500" />
                    Copy All Codes
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadCodes}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-4 w-4 text-slate-500" />
                Download as .txt
              </button>
            </div>

            {/* Proceed to Dashboard */}
            <button
              type="button"
              onClick={() => {
                toast.success("Two-Factor Authentication is active!");
                navigate("/dashboard");
              }}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16223A] font-semibold text-white transition hover:bg-[#1E2E4A]"
            >
              <span>I have saved my backup codes</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
