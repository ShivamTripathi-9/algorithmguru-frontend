import LegalDocument from "../components/common/LegalDocument";

const PRIVACY_SECTIONS = [
  {
    id: "overview",
    title: "1. Overview",
    paragraphs: [
      "AlgorithmGuru respects your privacy and is committed to protecting the personal data you share while learning AI and Machine Learning on our platform.",
      "This Privacy Policy explains what information we collect, how we use it to operate our interactive learning workspaces, and the choices you have over your account data.",
    ],
  },
  {
    id: "information-collected",
    title: "2. Information We Collect",
    paragraphs: [
      "We collect information you provide directly and activity generated as you progress through projects and assessments:",
    ],
    bullets: [
      "Account details such as your full name, email address, and encrypted authentication credentials.",
      "Two-factor authentication (2FA) configuration metadata and single-use backup code hashes when enabled.",
      "Learning progress, submitted Python code snippets, step completion status, and final quiz attempt scores.",
      "Issued certificate metadata including recipient name, project title, issue date, and verification ID.",
    ],
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Data",
    paragraphs: [
      "We use collected information strictly to deliver and improve AlgorithmGuru services:",
    ],
    bullets: [
      "Authenticate your session securely and verify 2FA challenges.",
      "Run and validate your code submissions inside isolated project execution environments.",
      "Track project completion, calculate progress percentages, and issue verifiable certificates.",
      "Respond to support inquiries, enterprise requests, and security notices.",
    ],
  },
  {
    id: "storage-security",
    title: "4. Local Storage & Security",
    paragraphs: [
      "AlgorithmGuru uses browser local storage to maintain your active authentication session token and cached profile summary so your workspace persists across page refreshes.",
      "We protect accounts with password hashing, bearer-token authentication, and optional email-based Two-Factor Authentication. Never share your backup codes or session tokens.",
    ],
  },
  {
    id: "your-rights",
    title: "5. Your Choices & Contact",
    paragraphs: [
      "You can update your display name and manage 2FA security settings at any time from your Profile or Settings page.",
      "To request account data access, correction, or deletion, please reach out through our Contact page with the Privacy & Data Request topic.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      badge="Legal"
      title="Privacy Policy"
      subtitle="How AlgorithmGuru collects, uses, and protects your account, code submissions, and certificate records."
      lastUpdated="December 2026"
      sections={PRIVACY_SECTIONS}
      relatedLinks={[
        { label: "Terms of Service", path: "/terms" },
        { label: "Contact Privacy Team", path: "/contact?topic=privacy" },
        { label: "Support Center", path: "/support" },
      ]}
    />
  );
}
