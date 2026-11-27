import React, { forwardRef } from "react";

const CertificateTemplate = forwardRef(function CertificateTemplate(
  { certificate, isSample = false },
  ref,
) {
  const recipientName =
    certificate?.recipient_name || "Swapnil Sunil Ambad";
  const projectTitle =
    certificate?.project_title || "Image Classification with CNNs";
  const certificateNumber =
    certificate?.certificate_number || "ALGOG-82C61008";
  const organizationName =
    certificate?.organization || "AlgorithmGuru";
  const institutionName =
    certificate?.institution || "AlgorithmGuru Academic Council";
  const score = certificate?.score || 85;

  const issueDate = certificate?.issued_at
    ? new Date(certificate.issued_at)
    : new Date();

  const apiBase =
    import.meta.env.VITE_VERIFY_URL ||
    import.meta.env.VITE_API_URL ||
    (typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
      ? `${window.location.protocol}//${window.location.hostname}:3000`
      : "http://192.168.1.249:3000");

  const verificationUrl = `${apiBase}/verify/${encodeURIComponent(certificateNumber)}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=0&data=${encodeURIComponent(
    verificationUrl,
  )}`;

  return (
    <div
      ref={ref}
      id="certificate-render-canvas"
      className="relative mx-auto overflow-hidden bg-[#FCFBF8] text-slate-900 shadow-2xl"
      style={{
        width: "100%",
        maxWidth: "960px",
        aspectRatio: "1.414 / 1",
        fontFamily: "'Times New Roman', Times, Georgia, serif",
      }}
    >
      {/* Decorative Gold Side Pillars (Matching the authentic template) */}
      {/* Left side decorative ribbon column */}
      <div className="absolute left-0 top-0 bottom-0 w-6 overflow-hidden md:w-8 pointer-events-none">
        <svg
          viewBox="0 0 32 600"
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          <path d="M0 0 L24 0 L8 600 L0 600 Z" fill="#D4AF37" opacity="0.8" />
          <path d="M8 0 L32 0 L16 600 L0 600 Z" fill="#C59B27" opacity="0.9" />
          <path d="M16 0 L28 0 L12 600 L0 600 Z" fill="#78350F" opacity="0.4" />
        </svg>
      </div>

      {/* Right side decorative ribbon column */}
      <div className="absolute right-0 top-0 bottom-0 w-6 overflow-hidden md:w-8 pointer-events-none">
        <svg
          viewBox="0 0 32 600"
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          <path d="M8 0 L32 0 L32 600 L24 600 Z" fill="#D4AF37" opacity="0.8" />
          <path d="M0 0 L24 0 L32 600 L16 600 Z" fill="#C59B27" opacity="0.9" />
          <path d="M4 0 L16 0 L32 600 L20 600 Z" fill="#78350F" opacity="0.4" />
        </svg>
      </div>

      {/* Outer Dark Navy Border */}
      <div className="absolute inset-x-7 inset-y-4 border-[2px] border-[#16223A] pointer-events-none md:inset-x-10 md:inset-y-6" />

      {/* Inner Accent Hairline */}
      <div className="absolute inset-x-[32px] inset-y-[20px] border-[0.75px] border-[#16223A]/30 pointer-events-none md:inset-x-[44px] md:inset-y-[28px]" />

      {/* Inner Gold Main Border */}
      <div className="absolute inset-x-[40px] inset-y-[28px] border-[1.5px] border-[#C59B27] pointer-events-none md:inset-x-[56px] md:inset-y-[38px]" />
      <div className="absolute inset-x-[43px] inset-y-[31px] border-[0.5px] border-[#E5C158] pointer-events-none md:inset-x-[60px] md:inset-y-[42px]" />

      {/* Corner Gold Diamond Ornaments */}
      <div className="absolute left-[38px] top-[26px] h-2 w-2 rotate-45 bg-[#C59B27] md:left-[54px] md:top-[36px] md:h-2.5 md:w-2.5" />
      <div className="absolute right-[38px] top-[26px] h-2 w-2 rotate-45 bg-[#C59B27] md:right-[54px] md:top-[36px] md:h-2.5 md:w-2.5" />
      <div className="absolute bottom-[26px] left-[38px] h-2 w-2 rotate-45 bg-[#C59B27] md:bottom-[36px] md:left-[54px] md:h-2.5 md:w-2.5" />
      <div className="absolute bottom-[26px] right-[38px] h-2 w-2 rotate-45 bg-[#C59B27] md:bottom-[36px] md:right-[54px] md:h-2.5 md:w-2.5" />

      {/* Main Certificate Content Container */}
      <div className="relative z-10 flex h-full flex-col justify-between px-12 py-8 md:px-18 md:py-11">
        {/* TOP HEADER: Logo Placeholders */}
        <div className="flex items-start justify-between gap-4">
          {/* Top-Left: Organization Logo Placeholder */}
          <div className="flex h-12 w-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white/80 px-2 text-center shadow-xs md:h-14 md:w-52">
            <span className="font-sans text-[10px] font-bold tracking-wide text-slate-700 md:text-[11px]">
              AlgorithmGuru
            </span>
            <span className="font-sans text-[8px] text-slate-400 md:text-[9px]">
              Official Credential
            </span>
          </div>

          {/* Top-Right: Partner Logo Placeholder */}
          <div className="flex h-12 w-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white/80 px-2 text-center shadow-xs md:h-14 md:w-52">
            <span className="font-sans text-[10px] font-bold tracking-wide text-slate-700 md:text-[11px]">
              Academic Council
            </span>
            <span className="font-sans text-[8px] text-slate-400 md:text-[9px]">
              Verified Assessment
            </span>
          </div>
        </div>

        {/* CENTER TYPOGRAPHY & RECIPIENT */}
        <div className="my-auto text-center px-4">
          {/* Certificate Main Title */}
          <h1 className="text-2xl font-bold tracking-[0.1em] text-[#16223A] sm:text-3xl md:text-[34px]">
            CERTIFICATE OF COMPLETION
          </h1>

          {/* Verification ID */}
          <p className="mt-1 font-sans text-[10px] font-semibold tracking-[0.2em] text-[#64748B] sm:text-xs">
            VERIFICATION ID: {certificateNumber}
          </p>

          {/* Subtitle */}
          <p className="mt-3 font-sans text-[9px] font-bold tracking-[0.24em] text-[#B8860B] sm:text-[10px] md:mt-4 md:text-xs">
            THIS CERTIFICATE IS PROUDLY PRESENTED TO
          </p>

          {/* Recipient Name in Elegant Large Serif Bold Italic */}
          <div className="mx-auto mt-2 max-w-2xl text-2xl font-bold italic text-[#111827] sm:text-3xl md:mt-3 md:text-[38px]">
            {recipientName}
          </div>

          {/* Narrative Body Text */}
          <p className="mx-auto mt-3 max-w-3xl font-sans text-[11px] leading-relaxed text-slate-700 sm:text-xs md:mt-4 md:text-[13px]">
            for outstanding dedication and successful completion of the project titled{" "}
            <span className="font-semibold text-slate-900">{projectTitle}</span>{" "}
            mentored at <span className="font-bold text-[#16223A]">AlgorithmGuru</span>,
            demonstrating technical proficiency with an assessment score of{" "}
            <span className="font-semibold text-slate-900">{score}%</span>.
          </p>
        </div>

        {/* BOTTOM SECTION: QR Code, Gold Ribbon Medal, Signature Placeholders */}
        <div className="flex items-end justify-between pt-2">
          {/* Left: QR Code & Scan To Verify */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-13 w-13 items-center justify-center rounded-lg border border-slate-300 bg-white p-1 shadow-xs md:h-16 md:w-16">
              <img
                src={qrCodeUrl}
                alt="Verification QR Code"
                className="h-full w-full object-contain"
                crossOrigin="anonymous"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <div className="font-sans text-[8px] font-bold tracking-wider text-slate-700 md:text-[9px]">
              <div>SCAN TO</div>
              <div>VERIFY</div>
            </div>
          </div>

          {/* Center-Left: Gold Medal Ribbon Badge */}
          <div className="relative -mb-1 flex flex-col items-center">
            {/* Ribbon Tails */}
            <div className="absolute -bottom-3 flex gap-1">
              <div className="h-6 w-2.5 -rotate-12 bg-[#B91C1C] md:h-8 md:w-3" />
              <div className="h-6 w-2.5 rotate-12 bg-[#B91C1C] md:h-8 md:w-3" />
            </div>

            {/* Circular Medal */}
            <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#E5C158] bg-gradient-to-br from-[#D97706] to-[#B45309] shadow-md md:h-13 md:w-13">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FDE68A] bg-[#CA8A04] md:h-9 md:w-9">
                <svg
                  className="h-5 w-5 text-amber-100 md:h-6 md:w-6"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Right: Signature Placeholders */}
          <div className="flex items-end gap-5 md:gap-8">
            {/* Signatory Placeholder 1 */}
            <div className="w-28 text-center font-sans md:w-34">
              <div className="flex h-9 items-center justify-center rounded-md border border-dashed border-slate-300 bg-white/70 text-[9px] text-slate-400 md:h-10 md:text-[9.5px]">
                AlgorithmGuru
              </div>
              <div className="mt-1 border-t border-slate-400 pt-1 text-[10px] font-bold text-slate-800 md:text-[11px]">
                Authorized Signatory
              </div>
              <div className="text-[8.5px] italic text-slate-500 md:text-[9px]">
                Founder / Director
              </div>
            </div>

            {/* Signatory Placeholder 2 */}
            <div className="w-28 text-center font-sans md:w-34">
              <div className="flex h-9 items-center justify-center rounded-md border border-dashed border-slate-300 bg-white/70 text-[9px] text-slate-400 md:h-10 md:text-[9.5px]">
                Academic Head
              </div>
              <div className="mt-1 border-t border-slate-400 pt-1 text-[10px] font-bold text-slate-800 md:text-[11px]">
                Authorized Signatory
              </div>
              <div className="text-[8.5px] italic text-slate-500 md:text-[9px]">
                AlgorithmGuru Academic Council
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CertificateTemplate;
