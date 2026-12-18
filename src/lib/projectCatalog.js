import { normalizeCategory } from "./categories";
import { getProjectImage } from "./projectImages";
import { PROJECT_COMPLEXITY_MAP } from "./projectComplexity";

export const DIFFICULTY_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

// 100% opaque, high-contrast pill styles (safe over dark cover photos & light surfaces)
export const DIFFICULTY_BADGE_STYLES = {
  Beginner: "bg-[#ECFDF5] text-[#065F46] border border-[#6EE7B7] shadow-sm",
  Intermediate: "bg-[#FEF3C7] text-[#78350F] border border-[#FCD34D] shadow-sm",
  Advanced: "bg-[#FFE4E6] text-[#881337] border border-[#FDA4AF] shadow-sm",
};

const DIFFICULTY_ALIASES = {
  beginner: "Beginner",
  easy: "Beginner",
  intermediate: "Intermediate",
  medium: "Intermediate",
  advanced: "Advanced",
  hard: "Advanced",
};

// Canonical metadata for backend-linked projects (by slug or UUID)
const CATALOG_ENTRIES = {
  "sentiment-analysis": {
    difficulty: "Beginner",
    category: "NLP",
    estimatedHours: 3,
    tags: ["HuggingFace", "DistilBERT", "Tokenization"],
    skills: ["Python", "HuggingFace", "Transformers", "DistilBERT", "Tokenization", "Attention Masks"],
    outcomes: [
      "Tokenize raw text into subword IDs and attention masks",
      "Run end-to-end sentiment inference with HuggingFace pipelines",
      "Fine-tune pretrained language models on labeled text",
      "Evaluate classification accuracy and confidence scores",
    ],
  },
  "image-classification": {
    difficulty: "Intermediate",
    category: "Computer Vision",
    estimatedHours: 4,
    tags: ["PyTorch", "CNN", "Softmax"],
    skills: ["Python", "PyTorch", "CNNs", "MaxPooling", "Image Normalization", "Softmax"],
    outcomes: [
      "Build convolutional and pooling layers in PyTorch",
      "Normalize pixel tensors for stable gradient training",
      "Implement a full training loop with loss backpropagation",
      "Diagnose overfitting vs generalization gaps on validation sets",
    ],
  },
  "text-summarization": {
    difficulty: "Beginner",
    category: "NLP",
    estimatedHours: 4,
    tags: ["Google T5", "Seq2Seq", "ROUGE"],
    skills: ["Python", "T5", "Seq2Seq", "Beam Search", "Nucleus Sampling", "ROUGE"],
    outcomes: [
      "Frame summarization and translation as unified text-to-text tasks",
      "Compare extractive vs abstractive generation strategies",
      "Tune beam search and top-p decoding parameters",
      "Evaluate summary quality with ROUGE-1, ROUGE-2, and ROUGE-L",
    ],
  },
  "object-detection": {
    difficulty: "Beginner",
    category: "Computer Vision",
    estimatedHours: 4,
    tags: ["YOLOv8", "Bounding Boxes", "NMS / mAP"],
    skills: ["Python", "YOLOv8", "PyTorch", "OpenCV", "Non-Maximum Suppression", "mAP"],
    outcomes: [
      "Predict multi-object classes and normalized xywh bounding boxes",
      "Filter duplicate detections using Non-Maximum Suppression (NMS)",
      "Run single-pass real-time object detection inference",
      "Measure detector precision across IoU thresholds with mAP",
    ],
  },
  "image-segmentation": {
    difficulty: "Intermediate",
    category: "Deep Learning",
    estimatedHours: 6,
    tags: ["U-Net", "Dice Loss", "Medical AI"],
    skills: ["Python", "PyTorch", "U-Net", "Skip Connections", "Dice Loss", "IoU"],
    outcomes: [
      "Construct a U-Net encoder-decoder with spatial skip connections",
      "Upsample feature maps via transposed convolutions",
      "Handle severe class imbalance with Dice Loss and IoU metrics",
      "Generate pixel-level binary masks on medical scan tensors",
    ],
  },
  "rag-llamaindex-huggingface-ollama": {
    difficulty: "Intermediate",
    category: "Generative AI",
    estimatedHours: 5,
    tags: ["LlamaIndex", "Ollama", "Vector RAG"],
    skills: ["Python", "LlamaIndex", "Ollama", "HuggingFace Embeddings", "Vector Search", "Cosine Similarity"],
    outcomes: [
      "Chunk documents with contextual overlap for semantic retrieval",
      "Index dense HuggingFace embeddings inside a vector store",
      "Rank relevant context chunks via cosine similarity search",
      "Ground local Ollama LLM responses in retrieved knowledge",
    ],
  },
  "autonomous-multi-agent-workflow": {
    difficulty: "Advanced",
    category: "AI Agents",
    estimatedHours: 6,
    tags: ["Multi-Agent", "ReAct", "Tool Use"],
    skills: ["Python", "ReAct Loop", "Tool Schemas", "Ollama", "Self-Reflection", "Multi-Agent"],
    outcomes: [
      "Build typed tools, JSON schema registries, and strict action parsers",
      "Implement a ReAct agent loop with max_steps and ToolError self-correction",
      "Coordinate Planner, scoped Researcher/Analyst agents, and a Critic node",
      "Benchmark agent trajectories for tool recall and step efficiency",
    ],
  },
  "credit-fraud-detection": {
    difficulty: "Intermediate",
    category: "Machine Learning",
    estimatedHours: 5,
    tags: ["Scikit-Learn", "PR-AUC", "Class Imbalance"],
    skills: ["Python", "Scikit-Learn", "ColumnTransformer", "Precision-Recall AUC", "Threshold Tuning", "Permutation Importance"],
    outcomes: [
      "Build leakage-free stratified train/test splits and ColumnTransformer pipelines",
      "Evaluate imbalanced fraud classifiers using Precision-Recall AUC instead of accuracy",
      "Compare class-weighted linear models and tree ensembles on fraud telemetry",
      "Optimize decision thresholds against real false-positive and fraud loss costs",
    ],
  },
  "customer-churn-calibration": {
    difficulty: "Advanced",
    category: "Machine Learning",
    estimatedHours: 6,
    tags: ["Feature Engineering", "Calibration", "Drift PSI/KS"],
    skills: ["Python", "Scikit-Learn", "RFM Features", "CalibratedClassifierCV", "Retention ROI", "PSI / KS Drift"],
    outcomes: [
      "Prevent future data leakage with strict temporal cohort splitting and out-of-fold encoding",
      "Engineer behavioral RFM and support-ticket velocity features from event logs",
      "Calibrate classifier probabilities and validate Brier score improvements",
      "Detect production distribution shifts using Population Stability Index and KS tests",
    ],
  },
  "mini-gpt-from-scratch": {
    difficulty: "Advanced",
    category: "Deep Learning",
    estimatedHours: 7,
    tags: ["PyTorch", "Self-Attention", "KV Cache"],
    skills: ["Python", "PyTorch", "Causal Attention", "Transformer Blocks", "Top-p Sampling", "KV Cache"],
    outcomes: [
      "Build a deterministic character tokenizer and token plus positional embeddings",
      "Implement scaled dot-product multi-head attention with strict causal masking",
      "Train a pre-norm decoder-only Transformer language model on CPU",
      "Decode autoregressively with temperature/top-k/top-p sampling and KV caching",
    ],
  },
  "hybrid-search-reranking-rag": {
    difficulty: "Advanced",
    category: "Generative AI",
    estimatedHours: 6,
    tags: ["BM25 + Dense", "RRF Fusion", "nDCG / MRR"],
    skills: ["Python", "PyPDF", "BM25", "TF-IDF / SVD Vectors", "Reciprocal Rank Fusion", "Retrieval Evals"],
    outcomes: [
      "Ingest PDF and Markdown corpus files while preserving page and section metadata",
      "Combine scratch BM25 lexical search with L2-normalized dense cosine retrieval",
      "Fuse and rerank candidate passages via Reciprocal Rank Fusion (RRF)",
      "Benchmark retrieval quality quantitatively with Recall@k, MRR, and nDCG@k",
    ],
  },
  "llm-guardrails-eval-routing": {
    difficulty: "Intermediate",
    category: "Generative AI",
    estimatedHours: 5,
    tags: ["Pydantic", "Guardrails", "Eval Harness"],
    skills: ["Python", "Pydantic", "PII Redaction", "Injection Detection", "Model Routing", "LLM Evals"],
    outcomes: [
      "Redact sensitive PII patterns and flag prompt-injection attacks before inference",
      "Enforce typed Pydantic output schemas with automated JSON validation repair loops",
      "Route requests across fast vs reasoning models with caching and budget circuit breakers",
      "Score production prompt pipelines against a deterministic golden evaluation dataset",
    ],
  },
  "stateful-sql-support-agent": {
    difficulty: "Advanced",
    category: "AI Agents",
    estimatedHours: 8,
    tags: ["SQLite Sandbox", "Agent Memory", "Approval Gates"],
    skills: ["Python", "SQLite", "Pydantic", "Memory Compression", "Human-in-the-Loop", "Agent Evals"],
    outcomes: [
      "Introspect SQLite schemas and enforce read-only query sandboxes against SQL mutations",
      "Combine sliding-window buffers, summary compression, and persistent episodic memory",
      "Gate state-mutating actions behind single-use human approval tokens and audit logs",
      "Run deterministic multi-turn support trajectory tests for memory and safety guarantees",
    ],
  },
  "visual-anomaly-detection": {
    difficulty: "Intermediate",
    category: "Computer Vision",
    estimatedHours: 6,
    tags: ["PyTorch", "Autoencoder", "Anomaly Heatmaps"],
    skills: ["Python", "PyTorch", "Pillow", "Convolutional Autoencoders", "ROC Calibration", "Defect Localization"],
    outcomes: [
      "Build normalized surface patch datasets and controllable synthetic defect generators",
      "Train a PyTorch convolutional autoencoder strictly on normal defect-free samples",
      "Calibrate anomaly detection thresholds using pixel residual maps and F1/ROC curves",
      "Localize defect bounding boxes automatically from smoothed error heatmaps",
    ],
  },
  "test-time-compute-mcts-prm": {
    difficulty: "Advanced",
    category: "Generative AI",
    estimatedHours: 8,
    tags: ["MCTS UCB1", "PyTorch PRM", "Best-of-N"],
    skills: ["Python", "PyTorch", "Process Reward Models", "Beam Search", "MCTS UCB1", "Compute Scaling"],
    outcomes: [
      "Build an immutable symbolic ReasoningState transition engine and exact trace verifier",
      "Train a calibrated PyTorch Process Reward Model (PRM) to score intermediate reasoning steps",
      "Implement Best-of-N aggregation, PRM-guided Beam Search, and MCTS with UCB1 selection",
      "Benchmark test-time compute scaling curves across Greedy, Majority Vote, Beam Search, and MCTS",
    ],
  },
  "bitemporal-memory-knowledge-graph": {
    difficulty: "Advanced",
    category: "AI Agents",
    estimatedHours: 6,
    tags: ["Bi-Temporal KG", "SQLite Graph", "Contradiction Repair"],
    skills: ["Python", "Pydantic", "SQLite", "Bi-Temporal Modeling", "BM25 + Graph Retrieval", "As-Of Queries"],
    outcomes: [
      "Model dual valid-time and system-time intervals with functional vs. multi-valued cardinality",
      "Detect overlapping contradictions and perform non-destructive edge supersession in SQLite",
      "Repair out-of-order late-arriving facts cleanly and execute valid_at x as_of time-travel queries",
      "Combine active bi-temporal graph traversal with BM25 lexical scoring for 0% stale-fact leakage",
    ],
  },
};

const ID_TO_SLUG_ALIAS = {
  "3": "image-classification",
  "b8ead011-6445-4484-9ab2-23473dbaab5a": "image-classification",
  "0184be6d-7ad5-434c-b36c-d99f2696eb87": "rag-llamaindex-huggingface-ollama",
  "4fc11ee9-a4f6-4c34-b131-d943e247d6ad": "object-detection",
  "92169fc6-d4af-41ae-aca8-2690e75797a8": "sentiment-analysis",
  "d62358a3-a686-42de-8b38-94b18c9011c2": "image-segmentation",
  "35c483b5-fadf-4aaa-9744-434071589195": "text-summarization",
  "a4f8c2d1-9b3e-47a6-8e12-5d7c9a0b3e41": "autonomous-multi-agent-workflow",
  "c6a1f4d2-8e3b-4c9a-91d0-2f8b7e6a5006": "credit-fraud-detection",
  "d7b2e5a3-9f4c-4d8b-a2e1-3a9c8f7b6007": "customer-churn-calibration",
  "e8c3a6b4-0a5d-4e7c-b3f2-4b0d9a8c7008": "mini-gpt-from-scratch",
  "f9d4b7c5-1b6e-4f6d-c4a3-5c1e0b9d8009": "hybrid-search-reranking-rag",
  "0ae5c8d6-2c7f-4a5e-95b4-6d2f1c0e9010": "llm-guardrails-eval-routing",
  "1bf6d9e7-3d8a-4b4f-86c5-7e3a2d1f0011": "stateful-sql-support-agent",
  "2c07eaf8-4e9b-4c3a-97d6-8f4b3e2a1012": "visual-anomaly-detection",
  "3d18fba9-5f0c-4d4b-a8e7-9a5c4f3b2016": "test-time-compute-mcts-prm",
  "4e29acb0-6a1d-4e5c-b9f8-0b6d5a4c3017": "bitemporal-memory-knowledge-graph",
};

const KEYWORD_CATALOG_RULES = [
  { pattern: /test-?time|mcts|process\s*reward/i, slug: "test-time-compute-mcts-prm" },
  { pattern: /bi-?temporal|supersess|time-?travel/i, slug: "bitemporal-memory-knowledge-graph" },
  { pattern: /fraud|imbalance|pr-?auc/i, slug: "credit-fraud-detection" },
  { pattern: /churn|calibrat|drift/i, slug: "customer-churn-calibration" },
  { pattern: /mini-?gpt|causal\s*attention|kv\s*cache/i, slug: "mini-gpt-from-scratch" },
  { pattern: /hybrid.*rag|rerank|bm25|reciprocal\s*rank/i, slug: "hybrid-search-reranking-rag" },
  { pattern: /guardrail|prompt\s*rout|pii\s*redact/i, slug: "llm-guardrails-eval-routing" },
  { pattern: /sql.*agent|approval\s*gate|episodic\s*memory/i, slug: "stateful-sql-support-agent" },
  { pattern: /anomaly\s*detect|autoencoder|defect/i, slug: "visual-anomaly-detection" },
  { pattern: /sentiment|emotion/i, slug: "sentiment-analysis" },
  { pattern: /image\s*classif|cnn/i, slug: "image-classification" },
  { pattern: /summariz|translat|\bt5\b/i, slug: "text-summarization" },
  { pattern: /object\s*detect|yolo/i, slug: "object-detection" },
  { pattern: /segment|u-?net|medical/i, slug: "image-segmentation" },
  { pattern: /\brag\b|llamaindex|ollama|retrieval/i, slug: "rag-llamaindex-huggingface-ollama" },
  { pattern: /multi-?agent|autonomous.*agent|tool\s*use/i, slug: "autonomous-multi-agent-workflow" },
];

function findCatalogEntry(rawProject) {
  const slugKey = rawProject?.slug ? String(rawProject.slug).trim().toLowerCase() : "";
  if (slugKey && CATALOG_ENTRIES[slugKey]) {
    return CATALOG_ENTRIES[slugKey];
  }

  const idKey = rawProject?.id != null ? String(rawProject.id).trim().toLowerCase() : "";
  if (idKey && ID_TO_SLUG_ALIAS[idKey]) {
    return CATALOG_ENTRIES[ID_TO_SLUG_ALIAS[idKey]];
  }

  const text = `${rawProject?.slug || ""} ${rawProject?.title || rawProject?.name || ""} ${rawProject?.description || ""}`;
  for (const rule of KEYWORD_CATALOG_RULES) {
    if (rule.pattern.test(text)) {
      return CATALOG_ENTRIES[rule.slug];
    }
  }

  return null;
}

export function normalizeDifficulty(raw, fallback = "Beginner") {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  return DIFFICULTY_ALIASES[trimmed.toLowerCase()] || trimmed;
}

function inferFallbackDifficulty(rawProject) {
  const text = `${rawProject?.title || rawProject?.name || ""} ${rawProject?.description || ""}`;
  if (/\brag\b|agent|multi-agent|langgraph|u-?net|segment|reinforcement/i.test(text)) {
    return "Advanced";
  }
  if (/yolo|object\s*detect|summariz|seq2seq|fine-tun|transformer|bert|xgboost|churn/i.test(text)) {
    return "Intermediate";
  }
  return "Beginner";
}

function parseHours(rawTime, estimatedHours, fallbackHours) {
  if (typeof estimatedHours === "number" && Number.isFinite(estimatedHours) && estimatedHours > 0) {
    return estimatedHours;
  }
  if (typeof rawTime === "string") {
    const match = rawTime.match(/\d+(\.\d+)?/);
    if (match) return Number(match[0]);
  }
  return fallbackHours ?? null;
}

function formatDuration(hours, rawTime) {
  if (hours != null) {
    return `${hours} ${hours === 1 ? "Hour" : "Hours"}`;
  }
  return rawTime || "Self-paced";
}

/**
 * Normalizes a raw backend project and attaches canonical difficulty rank,
 * category, estimated duration, tags, skills, outcomes, and cover image.
 */
export function normalizeProjectData(rawProject) {
  const p = rawProject || {};
  const catalog = findCatalogEntry(p);

  const rawCategory = p.category ? normalizeCategory(p.category) : "";
  const category =
    rawCategory && rawCategory !== "AI / ML" && rawCategory !== "All"
      ? rawCategory
      : catalog?.category || "Machine Learning";

  // Always preserve the backend DB difficulty when provided (only normalizing casing);
  // fall back to catalog/keyword inference only if the DB omits difficulty.
  const hasDbDifficulty =
    typeof p.difficulty === "string" && p.difficulty.trim().length > 0;
  const difficulty = hasDbDifficulty
    ? normalizeDifficulty(p.difficulty)
    : catalog?.difficulty || inferFallbackDifficulty(p);

  const estimatedHours = parseHours(p.time, p.estimated_hours, catalog?.estimatedHours);
  const time = formatDuration(estimatedHours, p.time);

  const backendTags = Array.isArray(p.tags) && p.tags.length > 0 ? p.tags : null;
  const backendSkills = Array.isArray(p.skills) && p.skills.length > 0 ? p.skills : null;

  const skills = backendSkills || catalog?.skills || ["Python", category];
  const tags = backendTags || catalog?.tags || skills.slice(0, 3);
  const outcomes =
    Array.isArray(p.outcomes) && p.outcomes.length > 0
      ? p.outcomes
      : catalog?.outcomes || [
          "Build a working end-to-end AI pipeline",
          "Validate implementation milestones in Python",
        ];

  const resolvedSlug = p.slug || ID_TO_SLUG_ALIAS[String(p.id || "").trim().toLowerCase()] || "";
  const complexityMeta = PROJECT_COMPLEXITY_MAP[resolvedSlug] || PROJECT_COMPLEXITY_MAP[p.slug] || null;
  const complexityScore =
    typeof p.complexity_score === "number"
      ? p.complexity_score
      : complexityMeta?.complexityScore ?? 50;
  const curriculumRank =
    typeof p.curriculum_rank === "number"
      ? p.curriculum_rank
      : complexityMeta?.curriculumRank ?? 999;

  return {
    id: p._id || p.id,
    slug: p.slug,
    title: p.title ?? p.name ?? "Untitled Project",
    description: p.description ?? "",
    overview: p.overview ?? p.description ?? "No overview available yet.",
    category,
    difficulty,
    difficultyRank: DIFFICULTY_RANK[difficulty] ?? 99,
    complexityScore,
    curriculumRank,
    solutionLoc: p.solution_loc ?? complexityMeta?.solutionLoc ?? null,
    learnerDeltaLoc: p.learner_delta_loc ?? complexityMeta?.learnerDeltaLoc ?? null,
    conceptualDepth: p.conceptual_depth ?? complexityMeta?.conceptualDepth ?? null,
    estimatedHours: estimatedHours ?? Number.MAX_SAFE_INTEGER,
    createdAt: p.created_at ?? null,
    time,
    tags,
    skills,
    outcomes,
    progress: p.progress ?? 0,
    quizPassed: Boolean(p.quizPassed),
    quizRequired: Boolean(p.quizRequired),
    stepsComplete: Boolean(p.stepsComplete),
    image: getProjectImage({ ...p, category }),
  };
}

/**
 * Sorts normalized projects by depth, cognitive load, and learner LOC within difficulty tiers.
 */
export function sortProjects(projects, sortMode = "Beginner First") {
  const list = Array.isArray(projects) ? [...projects] : [];
  const compareTitle = (a, b) => String(a.title || "").localeCompare(String(b.title || ""));

  if (sortMode === "Advanced First") {
    list.sort(
      (a, b) =>
        b.difficultyRank - a.difficultyRank ||
        b.complexityScore - a.complexityScore ||
        b.curriculumRank - a.curriculumRank ||
        b.estimatedHours - a.estimatedHours ||
        compareTitle(a, b),
    );
  } else if (sortMode === "Shortest Duration") {
    list.sort(
      (a, b) =>
        a.estimatedHours - b.estimatedHours ||
        a.complexityScore - b.complexityScore ||
        a.difficultyRank - b.difficultyRank ||
        compareTitle(a, b),
    );
  } else if (sortMode === "Most Popular") {
    list.sort(
      (a, b) =>
        b.progress - a.progress ||
        a.difficultyRank - b.difficultyRank ||
        a.complexityScore - b.complexityScore ||
        compareTitle(a, b),
    );
  } else if (sortMode === "Newest") {
    list.sort((a, b) => {
      const tsA = Date.parse(a.createdAt || "") || 0;
      const tsB = Date.parse(b.createdAt || "") || 0;
      return tsB - tsA || a.complexityScore - b.complexityScore || compareTitle(a, b);
    });
  } else {
    list.sort(
      (a, b) =>
        a.difficultyRank - b.difficultyRank ||
        a.complexityScore - b.complexityScore ||
        a.curriculumRank - b.curriculumRank ||
        a.estimatedHours - b.estimatedHours ||
        compareTitle(a, b),
    );
  }

  return list;
}
