import React, { useRef, useState } from "react";
import { Download, Copy, Check, ShieldCheck, Printer } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import CertificateTemplate from "./CertificateTemplate";
import { downloadCertificatePdf } from "../../lib/api";

export default function CertificatePreviewView({ certificate }) {
  const certificateRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const certNumber = certificate?.certificate_number || "ALGOG-82C61008";
  const fileName = `AlgorithmGuru-Certificate-${certNumber}.pdf`;

  const apiBase =
    import.meta.env.VITE_VERIFY_URL ||
    import.meta.env.VITE_API_URL ||
    (typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
      ? `${window.location.protocol}//${window.location.hostname}:3000`
      : "http://192.168.1.249:3000");

  const handleDownload = async () => {
    setDownloading(true);

    // 1. Primary: Download the pure vector PDF generated directly by the backend
    try {
      if (certificate?.id) {
        await downloadCertificatePdf(certificate.id, certNumber);
        setDownloading(false);
        return;
      }
    } catch (err) {
      console.warn("Backend PDF download failed, trying client capture:", err);
    }

    // 2. Secondary fallback: Capture high-res canvas of the clean vector React template
    try {
      if (certificateRef.current) {
        const canvas = await html2canvas(certificateRef.current, {
          scale: 3,
          useCORS: true,
          backgroundColor: "#FCFBF8",
          logging: false,
        });

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF({
          orientation: "landscape",
          unit: "pt",
          format: [841.89, 595.28], // A4 Landscape
        });

        pdf.addImage(imgData, "PNG", 0, 0, 841.89, 595.28);
        pdf.save(fileName);
      }
    } catch (err) {
      console.error("Failed to generate PDF from component:", err);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${apiBase}/verify/${encodeURIComponent(certNumber)}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Top Action Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {certificate?.project_title || "Image Classification with CNNs"}
              </h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                Verified Credential
              </span>
            </div>
            <p className="font-mono text-xs text-slate-500">
              ID: {certNumber} • Official Template
            </p>
          </div>
        </div>

        {/* Buttons: Copy ID, Print, Download PDF */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            title="Copy verification link"
          >
            {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
            <span>{copied ? "Copied!" : "Copy ID"}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            title="Print certificate"
          >
            <Printer size={16} />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Download size={16} />
            <span>{downloading ? "Generating PDF..." : "Download PDF"}</span>
          </button>
        </div>
      </div>

      {/* Mac-style Preview Window Frame */}
      <div className="overflow-hidden rounded-2xl border border-slate-300/80 bg-slate-900 shadow-xl">
        {/* macOS Title Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-rose-500" />
            <div className="h-3 w-3 rounded-full bg-amber-500" />
            <div className="h-3 w-3 rounded-full bg-emerald-500" />
            <span className="ml-3 font-mono text-xs font-medium text-slate-300">
              {fileName}
            </span>
          </div>

          <span className="text-xs text-slate-400">
            Rendered React Component • 100% Vector Layout
          </span>
        </div>

        {/* Certificate Component Display Area */}
        <div className="relative flex items-center justify-center bg-slate-800/60 p-4 sm:p-8">
          <div className="w-full max-w-[960px]">
            {/* Direct React Component Rendering */}
            <CertificateTemplate ref={certificateRef} certificate={certificate} />
          </div>
        </div>
      </div>

      {/* Print Specific CSS to ensure clean print */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #certificate-render-canvas, #certificate-render-canvas * {
            visibility: visible !important;
          }
          #certificate-render-canvas {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            max-width: none !important;
            box-shadow: none !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
