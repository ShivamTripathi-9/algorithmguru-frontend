import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Copy,
  Check,
  Download,
  KeyRound,
  X,
  AlertTriangle,
  Lock,
} from "lucide-react";
import * as api from "../../lib/api";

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
  const [setupDigits, setSetupDigits] = useState(Array(6).fill(""));
  const [setupVerifying, setSetupVerifying] = useState(false);
  const [backupCodes, setBackupCodes] = useState([]);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedAllCodes, setCopiedAllCodes] = useState(false);

  const setupInputsRef = useRef([]);
  const autoSubmitSetupRef = useRef("");

  const fetchStatus = async () => {
    try {
      setLoadingStatus(true);
      const res = await api.getTwoFactorStatus();
      if (res) {
        setStatus({
          is2FAEnabled: Boolean(res.is2FAEnabled),
          enabledAt: res.enabledAt || null,
          remainingBackupCodes: res.remainingBackupCodes ?? 0,
        });
      }
    } catch {
      // If endpoint fails or user unauthenticated
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  // --- Setup Flow ---
  const handleStartSetup = async () => {
    setShowSetupModal(true);
    setSetupStep("SETUP");
    setSetupDigits(Array(6).fill(""));
    autoSubmitSetupRef.current = "";
    setSetupLoading(true);

    try {
      const data = await api.setup2FA();
      setSetupData(data);
    } catch (err) {
      toast.error(err.message || "Failed to start 2FA setup");
      setShowSetupModal(false);
    } finally {
      setSetupLoading(false);
    }
  };

  const copySecretKey = () => {
    if (!setupData?.secret) return;
    navigator.clipboard.writeText(setupData.secret);
    setCopiedKey(true);
    toast.success("Secret key copied");
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleVerifySetup = async (token) => {
    if (setupVerifying) return;
    setSetupVerifying(true);

    try {
      const res = await api.confirmTwoFactorSetup(token);
      toast.success(res?.message || "2FA verified successfully!");
      if (res?.backupCodes && Array.isArray(res.backupCodes)) {
        setBackupCodes(res.backupCodes);
        setSetupStep("BACKUP_CODES");
      } else {
        setShowSetupModal(false);
        fetchStatus();
      }
    } catch (err) {
      toast.error(err.message || "Incorrect verification code. Please check your app.");
      setSetupDigits(Array(6).fill(""));
      autoSubmitSetupRef.current = "";
      setupInputsRef.current[0]?.focus();
    } finally {
      setSetupVerifying(false);
    }
  };

  const handleSetupDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...setupDigits];
    next[index] = clean;
    setSetupDigits(next);

    if (clean && index < 5) {
      setupInputsRef.current[index + 1]?.focus();
    }

    const full = next.join("");
    if (full.length === 6 && autoSubmitSetupRef.current !== full) {
      autoSubmitSetupRef.current = full;
      handleVerifySetup(full);
    }
  };

  const handleSetupKeyDown = (index, e) => {
    if (e.key === "Backspace" && !setupDigits[index] && index > 0) {
      setupInputsRef.current[index - 1]?.focus();
    }
  };

  const handleSetupPaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();

    const next = Array(6).fill("");
    pasted.split("").forEach((ch, i) => (next[i] = ch));
    setSetupDigits(next);
    setupInputsRef.current[Math.min(pasted.length, 5)]?.focus();

    if (pasted.length === 6 && autoSubmitSetupRef.current !== pasted) {
      autoSubmitSetupRef.current = pasted;
      handleVerifySetup(pasted);
    }
  };

  const handleCopyAllBackupCodes = () => {
    if (!backupCodes.length) return;
    navigator.clipboard.writeText(backupCodes.join("\n"));
    setCopiedAllCodes(true);
    toast.success("10 backup codes copied to clipboard");
    setTimeout(() => setCopiedAllCodes(false), 2000);
  };

  const handleDownloadBackupCodes = () => {
    if (!backupCodes.length) return;
    const content = `AlgorithmGuru 2FA Backup Recovery Codes\nGenerated: ${new Date().toLocaleString()}\n\nSave these 10 recovery codes in a safe place. If you ever lose your phone, you can use these codes to log in. Each code can be used only once.\n\n${backupCodes.join(
      "\n"
    )}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `algorithmguru-backup-codes-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Backup codes downloaded");
  };

  const handleFinishSetup = () => {
    setShowSetupModal(false);
    fetchStatus();
    toast.success("Two-Factor Authentication is active!");
  };

  const setupOtp = setupDigits.join("");
  const qrImage = setupData?.qrCodeUrl || setupData?.qrCodeDataUrl;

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
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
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
            Protect your account by requiring an authentication code from Google or Microsoft
            Authenticator upon login.
          </p>

          {status.is2FAEnabled && (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              {status.enabledAt && (
                <span>
                  Enabled on:{" "}
                  <strong>{new Date(status.enabledAt).toLocaleDateString()}</strong>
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
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-700">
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
                    Set Up Authenticator
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#5B6E8C]">
                    Follow the simple steps below to link your authenticator app without any manual typing.
                  </p>
                </div>

                {/* Important instruction banner */}
                <div className="mt-3.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-amber-950">
                        Scan from INSIDE your Authenticator app (Not phone camera)
                      </p>
                      <p className="mt-1 text-amber-800 leading-relaxed">
                        1. Open <strong>Google Authenticator</strong> or <strong>Microsoft Authenticator</strong> on your phone.<br />
                        2. Tap the <strong>+ (Plus)</strong> button &rarr; select <strong>Scan a QR code</strong>.<br />
                        <span className="text-[11px] text-amber-700">
                          (Note: Scanning with your phone's normal camera triggers Samsung Pass / manual entry prompts).
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* App icons */}
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                    <Smartphone className="h-3 w-3 text-blue-500" />
                    Google Authenticator
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                    <Smartphone className="h-3 w-3 text-teal-600" />
                    Microsoft Authenticator
                  </span>
                </div>

                {setupLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#119DA4]" />
                    <p className="mt-3 text-xs text-slate-500">Preparing setup QR code...</p>
                  </div>
                ) : (
                  <>
                    {/* QR Code */}
                    {qrImage && (
                      <div className="mt-5 flex flex-col items-center">
                        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-inner">
                          <img
                            src={qrImage}
                            alt="2FA QR Code"
                            className="h-44 w-44 sm:h-48 sm:w-48 mx-auto"
                          />
                        </div>
                      </div>
                    )}

                    {/* Manual Secret Key */}
                    {setupData?.secret && (
                      <div className="mt-4">
                        <p className="mb-1 text-xs text-slate-600">
                          Can&apos;t scan? Enter this key manually:
                        </p>
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs">
                          <span className="truncate pr-2 font-bold tracking-wider text-[#16223A]">
                            {setupData.secret}
                          </span>
                          <button
                            type="button"
                            onClick={copySecretKey}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-medium text-[#119DA4] shadow-xs hover:bg-slate-100"
                          >
                            {copiedKey ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Verification Code Form */}
                    <div className="mt-5">
                      <label className="mb-1.5 block text-xs font-semibold text-[#16223A]">
                        Enter 6-digit code from your app
                      </label>
                      <div
                        className="flex justify-between gap-2"
                        onPaste={handleSetupPaste}
                      >
                        {setupDigits.map((d, i) => (
                          <input
                            key={i}
                            ref={(el) => (setupInputsRef.current[i] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={d}
                            disabled={setupVerifying}
                            onChange={(e) => handleSetupDigitChange(i, e.target.value)}
                            onKeyDown={(e) => handleSetupKeyDown(i, e)}
                            className="h-11 w-11 rounded-xl border border-slate-300 text-center font-mono text-lg font-bold text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10 disabled:bg-slate-100"
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={setupVerifying || setupOtp.length !== 6}
                        onClick={() => handleVerifySetup(setupOtp)}
                        className="mt-4 h-11 w-full rounded-xl bg-[#16223A] font-semibold text-white transition hover:bg-[#1E2E4A] disabled:cursor-not-allowed disabled:opacity-60 text-sm"
                      >
                        {setupVerifying ? "Verifying..." : "Verify & Enable 2FA"}
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              /* BACKUP CODES STEP */
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
                  <KeyRound className="h-4 w-4" />
                  Recovery Access
                </div>

                <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A]">
                  Save Your Backup Codes
                </h3>

                <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-5 text-amber-900">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <strong>Save these 10 recovery codes in a safe place.</strong> If you ever
                      lose your phone, you can use these codes to log in. Each code can be used
                      only once.
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  {backupCodes.map((code, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center font-mono text-xs font-semibold tracking-wider text-[#16223A]"
                    >
                      {code}
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyAllBackupCodes}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copiedAllCodes ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied All
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        Copy All
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadBackupCodes}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" />
                    Download as .txt
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleFinishSetup}
                  className="mt-5 h-11 w-full rounded-xl bg-[#16223A] font-semibold text-white transition hover:bg-[#1E2E4A] text-sm"
                >
                  I have saved my backup codes
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

