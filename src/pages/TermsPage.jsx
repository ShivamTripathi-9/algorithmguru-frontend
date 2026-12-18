import LegalDocument from "../components/common/LegalDocument";

const TERMS_SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    paragraphs: [
      "By creating an account or accessing AlgorithmGuru, you agree to be bound by these Terms of Service and our Privacy Policy.",
      "If you are using AlgorithmGuru on behalf of an organization, university, or engineering team, you confirm that you are authorized to accept these terms on their behalf.",
    ],
  },
  {
    id: "accounts",
    title: "2. Accounts & Security",
    paragraphs: [
      "You are responsible for providing accurate registration details and safeguarding your password, verified email inbox, and backup recovery codes.",
      "AlgorithmGuru supports mandatory or optional Two-Factor Authentication depending on workspace policy. Notify support immediately if you suspect unauthorized access to your account.",
    ],
  },
  {
    id: "acceptable-use",
    title: "3. Code Execution & Acceptable Use",
    paragraphs: [
      "Our interactive Python workspace is provided solely for completing educational AI, Machine Learning, Deep Learning, NLP, Computer Vision, and Generative AI projects.",
    ],
    bullets: [
      "Do not attempt to probe, bypass, overload, or disrupt the execution sandbox or backend APIs.",
      "Do not execute malicious payloads, unauthorized network scans, or automated abuse against platform resources.",
      "Do not falsify quiz submissions or manipulate certificate verification records.",
    ],
  },
  {
    id: "certificates",
    title: "4. Content & Certificates",
    paragraphs: [
      "Project instructions, curricula, quizzes, and platform branding remain the intellectual property of AlgorithmGuru. You retain ownership of the original code you author while completing exercises.",
      "Verified certificates are issued only after completing required project steps and achieving the passing quiz threshold. AlgorithmGuru may revoke certificates obtained in violation of these terms.",
    ],
  },
  {
    id: "plans-contact",
    title: "5. Plans, Updates & Contact",
    paragraphs: [
      "Free and Pro learning plans, as well as custom Enterprise cohorts, are subject to the features described at signup or in your team agreement.",
      "We may update these Terms from time to time. Continued use of the platform after updates constitutes acceptance. For questions, reach out via our Contact page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      badge="Legal"
      title="Terms of Service"
      subtitle="Rules and guidelines for using AlgorithmGuru learning workspaces, code execution tools, and verified certificates."
      lastUpdated="December 2026"
      sections={TERMS_SECTIONS}
      relatedLinks={[
        { label: "Privacy Policy", path: "/privacy" },
        { label: "Contact Legal / Support", path: "/contact" },
        { label: "Support Center", path: "/support" },
      ]}
    />
  );
}
