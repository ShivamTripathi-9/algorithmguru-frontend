import { normalizeCategory } from "./categories";

export const PROJECT_IMAGES = {
  imageClassification: "/images/projects/image-classification.jpg",
  imageSegmentation: "/images/projects/image-segmentation.jpg",
  objectDetection: "/images/projects/object-detection.jpg",
  ragAssistant: "/images/projects/rag-assistant.jpg",
  sentimentAnalysis: "/images/projects/sentiment-analysis.jpg",
  textSummarization: "/images/projects/text-summarization.jpg",
  machineLearning: "/images/projects/machine-learning.jpg",
  deepLearning: "/images/projects/deep-learning.jpg",
  fraudDetection: "/images/projects/fraud-detection.jpg",
  churnPrediction: "/images/projects/churn-prediction.jpg",
  miniGpt: "/images/projects/mini-gpt.jpg",
  hybridRag: "/images/projects/hybrid-rag.jpg",
  llmGuardrails: "/images/projects/llm-guardrails.jpg",
  sqlAgent: "/images/projects/sql-agent.jpg",
  visualAnomaly: "/images/projects/visual-anomaly.jpg",
  aiAgents: "/images/projects/ai-agents.jpg",
  testTimeCompute: "/images/projects/test-time-compute.jpg",
  bitemporalMemory: "/images/projects/bitemporal-memory.jpg",
};

const ALL_PROJECT_IMAGES = Object.values(PROJECT_IMAGES);

export const DEFAULT_PROJECT_IMAGE = PROJECT_IMAGES.machineLearning;

// Known generic stock URLs previously hardcoded as fallback thumbnails
const GENERIC_PLACEHOLDER_PATTERNS = [
  "photo-1516321318423-f06f85e504b3",
  "photo-1526379095098-d400fd0bf935",
];

// Direct slug and UUID mapping for backend-linked projects
const SLUG_AND_ID_IMAGE_MAP = {
  "image-classification": PROJECT_IMAGES.imageClassification,
  "3": PROJECT_IMAGES.imageClassification,
  "b8ead011-6445-4484-9ab2-23473dbaab5a": PROJECT_IMAGES.imageClassification,

  "image-segmentation": PROJECT_IMAGES.imageSegmentation,
  "d62358a3-a686-42de-8b38-94b18c9011c2": PROJECT_IMAGES.imageSegmentation,

  "object-detection": PROJECT_IMAGES.objectDetection,
  "4fc11ee9-a4f6-4c34-b131-d943e247d6ad": PROJECT_IMAGES.objectDetection,

  "rag-llamaindex-huggingface-ollama": PROJECT_IMAGES.ragAssistant,
  "0184be6d-7ad5-434c-b36c-d99f2696eb87": PROJECT_IMAGES.ragAssistant,

  "sentiment-analysis": PROJECT_IMAGES.sentimentAnalysis,
  "92169fc6-d4af-41ae-aca8-2690e75797a8": PROJECT_IMAGES.sentimentAnalysis,

  "text-summarization": PROJECT_IMAGES.textSummarization,
  "35c483b5-fadf-4aaa-9744-434071589195": PROJECT_IMAGES.textSummarization,

  "autonomous-multi-agent-workflow": PROJECT_IMAGES.aiAgents,
  "a4f8c2d1-9b3e-47a6-8e12-5d7c9a0b3e41": PROJECT_IMAGES.aiAgents,

  "credit-fraud-detection": PROJECT_IMAGES.fraudDetection,
  "c6a1f4d2-8e3b-4c9a-91d0-2f8b7e6a5006": PROJECT_IMAGES.fraudDetection,

  "customer-churn-calibration": PROJECT_IMAGES.churnPrediction,
  "d7b2e5a3-9f4c-4d8b-a2e1-3a9c8f7b6007": PROJECT_IMAGES.churnPrediction,

  "mini-gpt-from-scratch": PROJECT_IMAGES.miniGpt,
  "e8c3a6b4-0a5d-4e7c-b3f2-4b0d9a8c7008": PROJECT_IMAGES.miniGpt,

  "hybrid-search-reranking-rag": PROJECT_IMAGES.hybridRag,
  "f9d4b7c5-1b6e-4f6d-c4a3-5c1e0b9d8009": PROJECT_IMAGES.hybridRag,

  "llm-guardrails-eval-routing": PROJECT_IMAGES.llmGuardrails,
  "0ae5c8d6-2c7f-4a5e-95b4-6d2f1c0e9010": PROJECT_IMAGES.llmGuardrails,

  "stateful-sql-support-agent": PROJECT_IMAGES.sqlAgent,
  "1bf6d9e7-3d8a-4b4f-86c5-7e3a2d1f0011": PROJECT_IMAGES.sqlAgent,

  "visual-anomaly-detection": PROJECT_IMAGES.visualAnomaly,
  "2c07eaf8-4e9b-4c3a-97d6-8f4b3e2a1012": PROJECT_IMAGES.visualAnomaly,
  "test-time-compute-mcts-prm": PROJECT_IMAGES.testTimeCompute,
  "3d18fba9-5f0c-4d4b-a8e7-9a5c4f3b2016": PROJECT_IMAGES.testTimeCompute,
  "bitemporal-memory-knowledge-graph": PROJECT_IMAGES.bitemporalMemory,
  "4e29acb0-6a1d-4e5c-b9f8-0b6d5a4c3017": PROJECT_IMAGES.bitemporalMemory,
};

const KEYWORD_IMAGE_RULES = [
  { pattern: /test-?time|mcts|process\s*reward/i, image: PROJECT_IMAGES.testTimeCompute },
  { pattern: /bi-?temporal|supersess|time-?travel/i, image: PROJECT_IMAGES.bitemporalMemory },
  { pattern: /fraud|imbalance|threshold/i, image: PROJECT_IMAGES.fraudDetection },
  { pattern: /churn|calibrat|drift|psi/i, image: PROJECT_IMAGES.churnPrediction },
  { pattern: /mini-?gpt|causal\s*attention|kv\s*cache/i, image: PROJECT_IMAGES.miniGpt },
  { pattern: /hybrid.*rag|rerank|bm25|reciprocal\s*rank/i, image: PROJECT_IMAGES.hybridRag },
  { pattern: /guardrail|prompt\s*rout|pii\s*redact/i, image: PROJECT_IMAGES.llmGuardrails },
  { pattern: /sql.*agent|approval\s*gate|episodic\s*memory/i, image: PROJECT_IMAGES.sqlAgent },
  { pattern: /anomaly\s*detect|autoencoder|defect/i, image: PROJECT_IMAGES.visualAnomaly },
  { pattern: /segment|u-?net|medical/i, image: PROJECT_IMAGES.imageSegmentation },
  { pattern: /object\s*detect|yolo|bounding\s*box/i, image: PROJECT_IMAGES.objectDetection },
  { pattern: /classif|cnn|resnet|vision/i, image: PROJECT_IMAGES.imageClassification },
  { pattern: /\brag\b|llamaindex|retrieval|vector|knowledge\s*bot|ollama/i, image: PROJECT_IMAGES.ragAssistant },
  { pattern: /sentiment|emotion|review/i, image: PROJECT_IMAGES.sentimentAnalysis },
  { pattern: /summariz|translat|\bt5\b|seq2seq/i, image: PROJECT_IMAGES.textSummarization },
  { pattern: /agent|planner|langgraph|autonomous|multi-agent/i, image: PROJECT_IMAGES.aiAgents },
  { pattern: /deep\s*learning|neural|transformer|\brnn\b|\blstm\b/i, image: PROJECT_IMAGES.deepLearning },
  { pattern: /churn|spam|regress|forecast|cluster|scikit|xgboost|tabular/i, image: PROJECT_IMAGES.machineLearning },
];

const CATEGORY_IMAGE_MAP = {
  "Machine Learning": PROJECT_IMAGES.machineLearning,
  "Deep Learning": PROJECT_IMAGES.deepLearning,
  "Computer Vision": PROJECT_IMAGES.imageClassification,
  NLP: PROJECT_IMAGES.sentimentAnalysis,
  "Generative AI": PROJECT_IMAGES.ragAssistant,
  "AI Agents": PROJECT_IMAGES.aiAgents,
};

function isGenericPlaceholderUrl(url) {
  if (!url || typeof url !== "string") return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return GENERIC_PLACEHOLDER_PATTERNS.some((pat) => trimmed.includes(pat));
}

function hashPick(seed) {
  const str = String(seed || "algorithmguru");
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return ALL_PROJECT_IMAGES[hash % ALL_PROJECT_IMAGES.length];
}

/**
 * Resolves the tailored local cover image for a project based on slug/ID,
 * title/description keywords, and category when no custom image URL is set.
 */
export function getFallbackProjectImage(project) {
  if (!project) return DEFAULT_PROJECT_IMAGE;

  const slugKey = project.slug ? String(project.slug).trim().toLowerCase() : "";
  const idKey = project.id != null ? String(project.id).trim().toLowerCase() : "";

  if (slugKey && SLUG_AND_ID_IMAGE_MAP[slugKey]) {
    return SLUG_AND_ID_IMAGE_MAP[slugKey];
  }
  if (idKey && SLUG_AND_ID_IMAGE_MAP[idKey]) {
    return SLUG_AND_ID_IMAGE_MAP[idKey];
  }

  const text = `${project.slug || ""} ${project.title || project.name || ""} ${project.description || ""}`;
  for (const rule of KEYWORD_IMAGE_RULES) {
    if (rule.pattern.test(text)) {
      return rule.image;
    }
  }

  if (project.category) {
    const canonicalCategory = normalizeCategory(project.category);
    if (CATEGORY_IMAGE_MAP[canonicalCategory]) {
      return CATEGORY_IMAGE_MAP[canonicalCategory];
    }
  }

  return hashPick(project.slug || project.id || project.title);
}

/**
 * Returns a project's custom image if provided (and non-placeholder),
 * otherwise falls back to a distinct tailored cover asset.
 */
export function getProjectImage(project) {
  if (!project) return DEFAULT_PROJECT_IMAGE;
  const rawImage = project.image || project.image_url || project.thumbnail;
  if (!isGenericPlaceholderUrl(rawImage)) {
    return rawImage;
  }
  return getFallbackProjectImage(project);
}

/**
 * Safe img onError handler that swaps broken remote URLs to a local cover.
 */
export function handleProjectImageError(event, project) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "true";
  img.src = getFallbackProjectImage(project);
}
