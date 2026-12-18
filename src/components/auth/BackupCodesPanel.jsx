import { useState } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  KeyRound,
} from "lucide-react";

/**
 * Displays generated one-time 2FA recovery codes with copy and .txt download actions.
 */
export default function BackupCodesPanel({
  backupCodes,
  onDone,
  doneLabel = "I have saved my backup codes",
  showArrow = false,
}) {
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyAll = () => {
    if (!backupCodes.length) return;
    navigator.clipboard.writeText(backupCodes.join("\n"));
    setCopiedAll(true);
    toast.success("All 10 backup codes copied to clipboard");
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownload = () => {
    if (!backupCodes.length) return;
    const content = `AlgorithmGuru 2FA Backup Recovery Codes\nGenerated: ${new Date().toLocaleString()}\n\nSave these 10 recovery codes in a safe place. If you ever lose access to your email, you can use these codes to log in. Each code can be used only once.\n\n${backupCodes.join(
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

  return (
    <div>
      <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
        <KeyRound className="h-4 w-4" />
        Recovery Access
      </div>

      <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#16223A]">
        Save Your Backup Codes
      </h3>

      <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-5 text-amber-900">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <strong>Important:</strong> Save these 10 recovery codes in a safe
            place. If you ever lose access to your email, you can use these
            codes to log in. Each code can be used only once.
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
        {backupCodes.map((code, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-center font-mono text-xs font-semibold tracking-wider text-[#16223A] sm:text-sm"
          >
            {code}
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {copiedAll ? (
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
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Download className="h-4 w-4 text-slate-500" />
          Download as .txt
        </button>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16223A] text-sm font-semibold text-white transition hover:bg-[#1E2E4A]"
      >
        <span>{doneLabel}</span>
        {showArrow && <ArrowRight className="h-4 w-4" />}
      </button>
    </div>
  );
}
