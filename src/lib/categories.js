export const CATEGORY_FILTERS = [
  "All",
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Computer Vision",
  "Generative AI",
  "AI Agents",
];

export const LEARNING_TRACKS = [
  { label: "Machine Learning", category: "Machine Learning" },
  { label: "Deep Learning", category: "Deep Learning" },
  { label: "Computer Vision", category: "Computer Vision" },
  { label: "NLP", category: "NLP" },
  { label: "Generative AI", category: "Generative AI" },
  { label: "AI Agents", category: "AI Agents" },
];

export const COMPANY_LINKS = [
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
  { label: "Privacy Policy", path: "/privacy" },
  { label: "Terms of Service", path: "/terms" },
  { label: "Support", path: "/support" },
];

export const SOCIAL_CHANNELS = [
  {
    id: "github",
    label: "GitHub",
    handle: "AlgorithmGuru Open Source",
    description: "Starter templates, open-source datasets, and community project blueprints.",
    path: "/contact?channel=github",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "AlgorithmGuru Network",
    description: "Career updates, alumni project showcases, and enterprise partnerships.",
    path: "/contact?channel=linkedin",
  },
  {
    id: "twitter",
    label: "Twitter",
    handle: "AlgorithmGuru Updates",
    description: "Product releases, new AI project launches, and weekly build highlights.",
    path: "/contact?channel=twitter",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "AlgorithmGuru Walkthroughs",
    description: "Step-by-step architecture breakdowns and live project reviews.",
    path: "/contact?channel=youtube",
  },
];

const CATEGORY_ALIASES = {
  all: "All",
  "machine-learning": "Machine Learning",
  "machine learning": "Machine Learning",
  "deep-learning": "Deep Learning",
  "deep learning": "Deep Learning",
  nlp: "NLP",
  "natural language processing": "NLP",
  "computer-vision": "Computer Vision",
  "computer vision": "Computer Vision",
  "generative-ai": "Generative AI",
  "generative ai": "Generative AI",
  "generative ai & rag": "Generative AI",
  "ai-agents": "AI Agents",
  "ai agents": "AI Agents",
};

/**
 * Normalizes backend slugs or display variations into canonical filter labels.
 */
export function normalizeCategory(raw) {
  if (!raw || typeof raw !== "string") return "All";
  const key = raw.trim().toLowerCase();
  return CATEGORY_ALIASES[key] || raw.trim();
}

export function getCategoryProjectsPath(category) {
  const canonical = normalizeCategory(category);
  if (!canonical || canonical === "All") return "/projects";
  return `/projects?category=${encodeURIComponent(canonical)}`;
}
