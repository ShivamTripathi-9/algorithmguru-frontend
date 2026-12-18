import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Award,
  Download,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  Search,
  Calendar,
  User,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  FileCheck,
  AlertCircle,
  RotateCw,
} from "lucide-react";
import { getCertificates, downloadCertificatePdf, getCachedUser } from "../../lib/api";
import CertificatePreviewView from "./CertificatePreviewView";

export default function CertificateGrid() {
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get("id");
  const isDemo = searchParams.get("demo") === "true";

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [activePreviewId, setActivePreviewId] = useState(() => requestedId || null);

  const apiBase =
    import.meta.env.VITE_VERIFY_URL ||
    import.meta.env.VITE_API_URL ||
    (typeof window !== "undefined"
      ? `${window.location.protocol}//${window.location.hostname}:3000`
      : "http://localhost:3000");

  useEffect(() => {
    let cancelled = false;
    const cachedUser = getCachedUser();

    getCertificates()
      .then((data) => {
        if (cancelled) return;
        setFetchError("");
        const list = Array.isArray(data) ? data : [];
        if (list.length > 0) {
          setCertificates(list);
          if (requestedId && list.some((c) => c.id === requestedId)) {
            setActivePreviewId(requestedId);
          }
        } else if (isDemo) {
          setCertificates([
            {
              id: "algog-default",
              certificate_number: "ALGOG-82C61008",
              recipient_name: cachedUser?.name || "Demo Learner",
              project_title: "Image Classification with CNNs",
              score: 85,
              issued_at: new Date().toISOString(),
            },
          ]);
        } else {
          setCertificates([]);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setFetchError(err?.message || "Could not load your certificates from the server.");
        setCertificates([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestedId, isDemo, reloadNonce]);

  const handleRetry = () => {
    setLoading(true);
    setFetchError("");
    setReloadNonce((n) => n + 1);
  };

  const handleCopyLink = (certNumber) => {
    const url = `${apiBase}/verify/${encodeURIComponent(certNumber)}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(certNumber);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleDownload = async (cert) => {
    setDownloadingId(cert.id);
    try {
      if (cert.id && !cert.id.toLowerCase().includes("default")) {
        await downloadCertificatePdf(cert.id, cert.certificate_number);
      } else {
        window.open(`${apiBase}/verify/${encodeURIComponent(cert.certificate_number)}/download`, "_blank");
      }
    } catch (err) {
      console.error("Failed to download PDF directly:", err);
      window.open(`${apiBase}/verify/${encodeURIComponent(cert.certificate_number)}/download`, "_blank");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredCertificates = certificates.filter((item) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const titleMatch = item.project_title?.toLowerCase().includes(query);
    const idMatch = item.certificate_number?.toLowerCase().includes(query);
    const nameMatch = item.recipient_name?.toLowerCase().includes(query);
    return titleMatch || idMatch || nameMatch;
  });

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="h-4 w-28 rounded-md bg-slate-200" />
                <div className="h-6 w-72 rounded-md bg-slate-200" />
                <div className="h-4 w-48 rounded-md bg-slate-200" />
              </div>
              <div className="flex gap-2">
                <div className="h-10 w-28 rounded-xl bg-slate-200" />
                <div className="h-10 w-28 rounded-xl bg-slate-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle size={28} />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">Unable to load certificates</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{fetchError}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16223A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#119DA4]"
        >
          <RotateCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs sm:p-16">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-xs">
          <Award size={32} />
        </div>
        <h3 className="mt-5 text-xl font-bold text-slate-900">
          No Certificates Earned Yet
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Complete all step-by-step tasks of any project and pass the final assessment quiz with 70% or higher to unlock your official verified certificate.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 rounded-xl bg-[#119DA4] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0C7E83]"
          >
            <span>Explore Projects</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Filter and Count Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#119DA4]/10 text-[#119DA4]">
            <FileCheck size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Your Certificates
            </h2>
            <p className="text-xs text-slate-500">
              {filteredCertificates.length} {filteredCertificates.length === 1 ? "credential" : "credentials"} officially verified and issued
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by project or ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#119DA4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#119DA4]/20"
          />
        </div>
      </div>

      {/* Certificates List */}
      <div className="space-y-4">
        {filteredCertificates.map((cert) => {
          const isSelected = cert.id === requestedId;
          const isPreviewOpen = activePreviewId === cert.id;
          const verifyUrl = `${apiBase}/verify/${encodeURIComponent(cert.certificate_number)}`;
          const formattedDate = cert.issued_at
            ? new Date(cert.issued_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "N/A";

          return (
            <div
              key={cert.id}
              className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition-all ${
                isSelected
                  ? "border-[#119DA4] ring-2 ring-[#119DA4]/20"
                  : "border-slate-200 hover:border-slate-300 hover:shadow-md"
              }`}
            >
              {/* Main Certificate Card Body */}
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left Column: Icon + Primary Certificate Info */}
                  <div className="flex flex-1 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 text-white shadow-md">
                      <Award size={24} />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-900">
                          {cert.certificate_number}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <ShieldCheck size={13} />
                          Verified
                        </span>

                        <span className="rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          Score: {cert.score ?? 85}%
                        </span>
                      </div>

                      <h3 className="text-lg font-bold leading-snug text-slate-900 sm:text-xl">
                        {cert.project_title || "Algorithm Specialization Project"}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <User size={14} className="text-slate-400" />
                          <span>
                            Recipient: <strong className="text-slate-700">{cert.recipient_name}</strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-slate-400" />
                          <span>
                            Issued: <strong className="text-slate-700">{formattedDate}</strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Sparkles size={14} className="text-amber-500" />
                          <span>AlgorithmGuru Academic Council</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Action Buttons */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
                    <button
                      onClick={() => handleCopyLink(cert.certificate_number)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
                      title="Copy public verification link"
                    >
                      {copiedId === cert.certificate_number ? (
                        <>
                          <Check size={14} className="text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <a
                      href={verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-[#119DA4]"
                      title="Open verification page in new tab"
                    >
                      <ExternalLink size={14} />
                      <span>Verify Online</span>
                    </a>

                    <button
                      onClick={() => handleDownload(cert)}
                      disabled={downloadingId === cert.id}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#16223A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#119DA4] disabled:opacity-60"
                      title="Download authentic PDF certificate"
                    >
                      <Download size={14} />
                      <span>{downloadingId === cert.id ? "Downloading..." : "Download PDF"}</span>
                    </button>

                    <button
                      onClick={() => setActivePreviewId(isPreviewOpen ? null : cert.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                      title="Toggle visual certificate template preview"
                    >
                      {isPreviewOpen ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span className="hidden sm:inline">
                        {isPreviewOpen ? "Hide Preview" : "Preview"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {isPreviewOpen && (
                <div className="border-t border-slate-200 bg-slate-900/95 p-4 sm:p-6">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold">Visual Template Preview</span>
                    <button
                      onClick={() => setActivePreviewId(null)}
                      className="cursor-pointer text-slate-400 underline hover:text-white"
                    >
                      Close Preview
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <CertificatePreviewView certificate={cert} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
