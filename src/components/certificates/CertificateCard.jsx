import React from "react";
import { Download, Eye, Award } from "lucide-react";
import { downloadCertificatePdf } from "../../lib/api";

export default function CertificateCard({
  certificate,
  isSelected = false,
  onSelect,
}) {
  const certNumber = certificate?.certificate_number || "ALGOG-82C61008";
  const fileName = `AlgorithmGuru-Certificate-${certNumber}.pdf`;

  const handleDownload = async (e) => {
    e.stopPropagation();
    try {
      if (certificate?.id && !certificate.id.toLowerCase().includes("lia")) {
        await downloadCertificatePdf(certificate.id, certNumber);
        return;
      }
    } catch {
      // fallback
    }
  };

  const issuedDate = certificate?.issued_at
    ? new Date(certificate.issued_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Jul 25, 2026";

  return (
    <div
      onClick={() => onSelect && onSelect(certificate)}
      className={`group cursor-pointer rounded-2xl border bg-white p-5 shadow-xs transition-all hover:-translate-y-1 hover:shadow-md ${
        isSelected
          ? "border-indigo-600 ring-2 ring-indigo-500/20"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {/* Mini Visual Preview Mockup using pure HTML/CSS */}
      <div className="relative mb-4 aspect-[1.414/1] w-full overflow-hidden rounded-xl border border-amber-200/80 bg-[#FCFBF8] p-3 text-center shadow-xs">
        <div className="absolute inset-1 border border-[#0F172A] pointer-events-none" />
        <div className="absolute inset-2 border border-[#CA8A04]/40 pointer-events-none" />
        <div className="flex h-full flex-col justify-between py-1">
          <div className="text-[7.5px] font-extrabold tracking-widest text-[#1E3A8A]">
            ALGORITHM GURU
          </div>
          <div>
            <div className="text-[8px] font-bold tracking-wider text-slate-900">
              CERTIFICATE OF COMPLETION
            </div>
            <div className="text-[10px] font-bold italic text-slate-800">
              {certificate.recipient_name || "Swapnil Sunil Ambad"}
            </div>
            <div className="text-[7px] font-semibold text-[#CA8A04]">
              mentored at AlgorithmGuru
            </div>
          </div>
          <div className="flex justify-between px-2 text-[6px] text-slate-500">
            <span>ID: {certNumber?.slice(0, 14)}</span>
            <span className="font-bold text-emerald-600">Verified</span>
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="line-clamp-1 font-bold text-slate-900">
            {certificate.project_title || "Image Classification with CNNs"}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Issued {issuedDate} • {certificate.score || 95}%
          </p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Award size={18} />
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onSelect && onSelect(certificate)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
            isSelected
              ? "bg-indigo-600 text-white"
              : "border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Eye size={14} />
          <span>{isSelected ? "Currently Viewing" : "Preview"}</span>
        </button>

        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          title="Download PDF directly"
        >
          <Download size={14} />
          <span className="hidden sm:inline">Download</span>
        </button>
      </div>
    </div>
  );
}
