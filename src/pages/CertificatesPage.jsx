import CertificateHero from "../components/certificates/CertificateHero";
import CertificateGrid from "../components/certificates/CertificateGrid";

export default function CertificatesPage() {
  return (
    <div className="min-h-screen bg-[#F7FAFB]">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <CertificateHero />
        <CertificateGrid />
      </div>
    </div>
  );
}
