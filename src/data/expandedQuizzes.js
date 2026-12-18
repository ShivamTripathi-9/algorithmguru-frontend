export const EXPANDED_QUIZZES = {
  "credit-fraud-detection": {
    "topic": "Credit & Transaction Fraud Detection Pipeline",
    "passScore": 70,
    "questions": [
      {
        "id": "fd-q1",
        "prompt": "Why is raw classification accuracy misleading on a transaction dataset where only 3.5% of rows are fraudulent?",
        "options": [
          "A model that predicts 'not fraud' for every transaction still gets 96.5% accuracy while catching 0% of fraud",
          "Accuracy cannot be computed when labels are binary integers 0 and 1",
          "LogisticRegression always outputs accuracy equal to 0.5 on imbalanced data",
          "Stratified splitting converts accuracy into a negative number"
        ],
        "answer": 0,
        "explain": "On heavily imbalanced fraud datasets, predicting the majority class everywhere yields high accuracy (96.5%) with zero recall, so Precision-Recall AUC, recall, precision, and F1 are required."
      },
      {
        "id": "fd-q2",
        "prompt": "Why must 'chargeback_status' and 'transaction_id' be removed before splitting and training a real-time fraud detector?",
        "options": [
          "scikit-learn refuses to run if a dataset has more than seven columns",
          "chargeback_status is post-event target leakage unavailable at authorization time, and transaction_id is a non-generalizable identifier",
          "Removing them automatically balances the 3.5% fraud class to 50%",
          "OneHotEncoder only accepts numeric columns"
        ],
        "answer": 1,
        "explain": "Chargebacks happen days after a transaction clears, so including chargeback_status leaks future label information that does not exist at live scoring time, while transaction_id only encourages memorization."
      },
      {
        "id": "fd-q3",
        "prompt": "What two safeguards does a ColumnTransformer with StandardScaler and OneHotEncoder(handle_unknown='ignore') provide when fitted strictly on X_train?",
        "options": [
          "It prevents test-set statistics from leaking into scaling and avoids crashes on unseen production categories",
          "It deletes missing rows from X_test and retrains the model on every request",
          "It forces every transaction probability to equal 0.5",
          "It eliminates the need for a stratified train/test split"
        ],
        "answer": 0,
        "explain": "Fitting StandardScaler only on X_train avoids distribution leakage from X_test, while handle_unknown='ignore' encodes previously unseen merchant categories or channels as zero vectors instead of throwing an error."
      },
      {
        "id": "fd-q4",
        "prompt": "What typically happens when switching LogisticRegression from class_weight=None to class_weight='balanced' on an imbalanced fraud dataset?",
        "options": [
          "Fraud recall increases substantially while precision at the 0.5 threshold drops due to more false positives",
          "Both precision and recall always become 1.0 immediately",
          "The model stops predicting any positive fraud cases",
          "Training data is duplicated on disk until both classes have 10,000 rows"
        ],
        "answer": 0,
        "explain": "Balanced class weighting penalizes missed fraud cases inversely proportional to class frequency, shifting the boundary to catch more fraud (higher recall) at the expense of flagging more legitimate alerts (lower precision at 0.5)."
      },
      {
        "id": "fd-q5",
        "prompt": "Why do tree ensembles like RandomForestClassifier and HistGradientBoostingClassifier outperform LogisticRegression on non-linear fraud patterns?",
        "options": [
          "Trees ignore feature scaling and therefore drop all numeric columns automatically",
          "Decision trees learn conditional multi-feature interactions (such as small amount + high velocity + late night + distance) that a single linear hyperplane cannot separate",
          "Tree ensembles never require validation splits",
          "LogisticRegression cannot output predicted probabilities"
        ],
        "answer": 1,
        "explain": "Fraud rings often combine conditional interactions like low-dollar card testing with burst velocity and unusual hours; tree splits capture those conjunctions directly, raising PR-AUC."
      },
      {
        "id": "fd-q6",
        "prompt": "When manual alert review costs $15 and a missed fraud costs $250, how should the production decision threshold be chosen?",
        "options": [
          "Keep 0.5 hardcoded because scikit-learn uses 0.5 in predict()",
          "Set the threshold to 0.99 so zero legitimate customers are ever reviewed",
          "Scan candidate thresholds on a held-out validation split to minimize fp * review_cost + fn * fraud_loss",
          "Pick whichever threshold maximizes raw accuracy on the training set"
        ],
        "answer": 2,
        "explain": "Because false negatives ($250 fraud loss) cost far more than false positives ($15 review cost), tuning the threshold on validation probabilities to minimize expected cost outperforms the arbitrary 0.5 default."
      }
    ]
  },
  "customer-churn-calibration": {
    "topic": "Customer Churn Prediction, Calibration & Drift Monitoring",
    "passScore": 70,
    "questions": [
      {
        "id": "cc-q1",
        "prompt": "Why must a monthly customer churn model split train and evaluation sets strictly by snapshot_month rather than using random train_test_split?",
        "options": [
          "Random splits cause Scikit-Learn's StandardScaler to fail on strings",
          "Random splits leak future cohort behavior and macro shocks into training, inflating validation metrics",
          "Temporal splits guarantee equal churn rates across every month",
          "Random splits cannot preserve feature column names in CSV files"
        ],
        "answer": 1,
        "explain": "In production, models only see past snapshots when predicting future cohorts. Random splitting leaks future time periods and temporal correlations backward into training."
      },
      {
        "id": "cc-q2",
        "prompt": "When applying smoothed out-of-fold target encoding to plan_tier, what prevents target leakage and rare-category overfitting?",
        "options": [
          "Computing category means inside each training fold's fit_idx only and shrinking small counts toward the global fold mean",
          "Encoding test_records using each test row's own churned label",
          "Replacing all missing categories with 1.0 before splitting",
          "Fitting StandardScaler on the combined train and test arrays before cross-validation"
        ],
        "answer": 0,
        "explain": "Out-of-fold encoding prevents a row's own label from appearing in its feature vector, while additive smoothing pulls low-count categories toward the fold global mean."
      },
      {
        "id": "cc-q3",
        "prompt": "A class_weight='balanced' churn classifier achieves 0.84 ROC-AUC, yet its Brier score is poor. How does CalibratedClassifierCV fix this?",
        "options": [
          "It drops the positive class weight and removes minority examples from training",
          "It fits a monotonic or sigmoid mapping via cross-validation to align predicted probabilities with true empirical frequencies",
          "It increases max_depth until every leaf has zero Gini impurity",
          "It switches the evaluation metric from Brier score to accuracy"
        ],
        "answer": 1,
        "explain": "Reweighting classes improves separation but biases predicted probabilities upward. Platt scaling (sigmoid) or isotonic regression recalibrates probabilities to true churn likelihoods, lowering Brier score."
      },
      {
        "id": "cc-q4",
        "prompt": "Given the expected-value rule below, should a customer with p_churn = 0.85, ltv = 60, save_rate = 0.35, and offer_cost = 25 receive a retention offer?",
        "code": "ev = p_churn * save_rate * ltv - offer_cost",
        "options": [
          "Yes, because p_churn is above 0.50",
          "Yes, because save_rate * ltv is positive",
          "No, because expected_net_value is -7.15, which loses money on average",
          "Only if budget remains after targeting higher-LTV customers"
        ],
        "answer": 2,
        "explain": "Expected net value is 0.85 * 0.35 * 60 - 25 = 17.85 - 25 = -7.15. Sending negative-EV offers destroys net retained revenue even if budget is available."
      },
      {
        "id": "cc-q5",
        "prompt": "Why do production churn pipelines track Population Stability Index (PSI) and two-sample KS statistics on incoming prod_batch.csv features?",
        "options": [
          "To detect covariate distribution shifts immediately before delayed churn labels become available",
          "To sort customer_id strings alphabetically without memory overhead",
          "To compute StratifiedKFold indices for training data",
          "To convert binary churn labels into continuous LTV values"
        ],
        "answer": 0,
        "explain": "Churn outcomes take weeks or months to materialize. Monitoring PSI and KS against training feature distributions catches upstream behavior shifts immediately at scoring time."
      },
      {
        "id": "cc-q6",
        "prompt": "Why should teams run a per-segment calibration and recall audit across plan_tier cohorts even when aggregate validation ROC-AUC looks strong?",
        "options": [
          "Aggregate metrics can mask collapsed recall or miscalibrated probabilities on smaller high-LTV enterprise cohorts",
          "Scikit-Learn raises a ValueError if plan_tier is not audited separately",
          "Brier score is undefined when multiple plan tiers exist in the dataset",
          "Segment auditing eliminates the need for out-of-fold target encoding"
        ],
        "answer": 0,
        "explain": "High-volume starter accounts dominate aggregate metrics. Auditing recall and Expected Calibration Error (ECE) by tier ensures enterprise cohorts remain well-calibrated and detectable."
      }
    ]
  },
  "mini-gpt-from-scratch": {
    "topic": "Build a Mini-GPT & Self-Attention Transformer from Scratch",
    "passScore": 70,
    "questions": [
      {
        "id": "mg-q1",
        "prompt": "Why does causal self-attention fill the upper triangle of the raw score matrix with -inf before applying softmax?",
        "code": "scores = scores.masked_fill(~causal_mask, float(\"-inf\"))\nattn_weights = F.softmax(scores, dim=-1)",
        "options": [
          "So softmax turns future positions into exact 0.0 probability weights and prevents tokens from peeking ahead",
          "To double the attention weight placed on the final token in the sequence",
          "Because PyTorch Linear layers cannot accept positive numbers",
          "To eliminate the need for positional embeddings"
        ],
        "answer": 0,
        "explain": "Since exp(-inf) = 0, masking upper-triangular attention scores with -inf guarantees that token t assigns zero weight to tokens > t while remaining rows still sum to 1.0."
      },
      {
        "id": "mg-q2",
        "prompt": "Why are dot-product attention scores scaled by 1 / sqrt(d_k) prior to softmax?",
        "options": [
          "To convert cross-entropy loss directly into perplexity",
          "To keep score variance near 1 as head dimension d_k grows, preventing saturated softmax gradients",
          "To make attention weights sum to d_k instead of 1",
          "To ensure Q and K have different embedding dimensions"
        ],
        "answer": 1,
        "explain": "For unit-variance vectors, the dot product q . k has variance d_k. Dividing by sqrt(d_k) restores unit variance so softmax does not collapse into near one-hot spikes with tiny gradients."
      },
      {
        "id": "mg-q3",
        "prompt": "What structural advantage does a Pre-LayerNorm Transformer block (x + sublayer(ln(x))) have over Post-LayerNorm?",
        "options": [
          "It eliminates the feed-forward network completely",
          "It keeps an unnormalized residual highway so gradients flow cleanly through deep stacks",
          "It removes the need for causal masking during training",
          "It halves the vocabulary size automatically"
        ],
        "answer": 1,
        "explain": "Applying LayerNorm before each sub-layer preserves an unobstructed identity residual stream from output back to early layers, stabilizing optimization."
      },
      {
        "id": "mg-q4",
        "prompt": "In MiniGPT, why is lm_head.weight tied to token_embedding.weight?",
        "code": "self.lm_head.weight = self.embed.token_embedding.weight",
        "options": [
          "It forces every generated sentence to repeat the prompt verbatim",
          "It reduces parameter count and shares input/output token geometry across embeddings and logits",
          "It disables weight updates for the token embedding matrix",
          "It converts character tokenization into subword BPE automatically"
        ],
        "answer": 1,
        "explain": "Both the input embedding table and the bias-free output projection map between vocab_size and d_model; tying them saves parameters and shares semantic similarity structure."
      },
      {
        "id": "mg-q5",
        "prompt": "How does nucleus (top-p) sampling differ from fixed top-k sampling during text generation?",
        "options": [
          "Top-p always selects the single lowest-probability token",
          "Top-p dynamically adjusts candidate count to the smallest set of top tokens whose cumulative probability reaches p",
          "Top-p ignores temperature scaling completely",
          "Top-p requires recomputing the training dataset after each character"
        ],
        "answer": 1,
        "explain": "While top-k always keeps a fixed number k of candidates regardless of confidence, top-p adapts the candidate pool size based on how concentrated or flat the probability distribution is."
      },
      {
        "id": "mg-q6",
        "prompt": "During KV-cache incremental decoding of a single new token at position t, which tensors are newly computed versus reused from cache?",
        "options": [
          "New Q, K, and V are computed only for token t, while cached past K and V tensors for 0..t-1 are concatenated",
          "Only Q is cached and K/V are discarded at every step",
          "All past tokens 0..t are re-embedded and projected through every layer from scratch",
          "Position embeddings are fixed to index 0 for every generated token"
        ],
        "answer": 0,
        "explain": "KV caching projects only the newest token into Q_t, K_t, V_t, appends K_t and V_t to cached prefix keys/values, and computes causal attention against the full sequence using start_pos = t."
      }
    ]
  },
  "hybrid-search-reranking-rag": {
    "topic": "Hybrid Search & Reranking RAG Engine with Retrieval Evals",
    "passScore": 70,
    "questions": [
      {
        "id": "hr-q1",
        "prompt": "Why should structure-aware chunking split documents at Markdown headings before applying sliding word windows?",
        "options": [
          "To compress PDF byte sizes by 90% before ingestion",
          "To keep overlapping passages semantically coherent without bleeding across unrelated section topics",
          "To bypass metadata parsing during document loading",
          "To force every chunk across the entire corpus to share one global chunk_id"
        ],
        "answer": 1,
        "explain": "Splitting along section headings first keeps section titles aligned with their paragraphs so sliding-window overlaps never merge unrelated topics into one passage."
      },
      {
        "id": "hr-q2",
        "prompt": "What two parameters in Okapi BM25 prevent repetitive keyword stuffing and overly verbose passages from dominating lexical rankings?",
        "code": "idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / avgdl)))",
        "options": [
          "k1 for term-frequency saturation and b for document-length normalization",
          "rrf_k for rank smoothing and n_components for SVD rank reduction",
          "overlap for chunk stride and max_words for context truncation",
          "alpha for L2 vector scaling and temperature for LLM sampling"
        ],
        "answer": 0,
        "explain": "In BM25, k1 dampens diminishing returns from high term frequencies (TF saturation), while b scales the penalty applied to documents longer than avgdl."
      },
      {
        "id": "hr-q3",
        "prompt": "Why do production dense retrievers L2-normalize both passage embeddings and query vectors to unit length?",
        "options": [
          "Because NumPy dot products cannot execute on unnormalized arrays",
          "So cosine similarity reduces directly to an inner product without bias toward high-magnitude passages",
          "To convert floating-point vectors into integer token IDs",
          "To replace inverse document frequency weights inside BM25"
        ],
        "answer": 1,
        "explain": "When both passage and query vectors have L2 norm equal to 1.0, their dot product equals cosine similarity, removing magnitude bias."
      },
      {
        "id": "hr-q4",
        "prompt": "Why is metadata pre-filtering preferred over post-filtering global top-k results in multi-tenant or categorized RAG?",
        "options": [
          "Post-filtering can yield zero results if global top-k hits all belong to other categories (recall collapse)",
          "Pre-filtering eliminates the need to tokenize queries in BM25",
          "Post-filtering doubles the dimensionality of TruncatedSVD vectors",
          "Pre-filtering automatically writes SQL migration scripts"
        ],
        "answer": 0,
        "explain": "If another category dominates global top-k scores, dropping mismatched items afterward leaves few or zero hits; pre-filtering restricts scoring to eligible chunk IDs upfront."
      },
      {
        "id": "hr-q5",
        "prompt": "How does Reciprocal Rank Fusion (RRF) combine BM25 and dense cosine search results without tuning score-scaling hyperparameters?",
        "code": "rrf_score[cid] += 1.0 / (k + rank)",
        "options": [
          "It averages raw BM25 scores with raw cosine logits directly",
          "It converts heterogeneous scores into 1-indexed rank positions and sums 1 / (k + rank) across lists",
          "It drops every passage that does not appear at rank 1 in both lists",
          "It sorts candidates alphabetically by chunk_id before scoring"
        ],
        "answer": 1,
        "explain": "RRF is rank-based rather than score-based, allowing incompatible lexical and vector scales to merge cleanly while rewarding consensus passages."
      },
      {
        "id": "hr-q6",
        "prompt": "Why must retrieval evaluation compute novelty-aware nDCG@k when multiple chunks share the same relevant doc_id?",
        "options": [
          "Because duplicate chunks from one document would otherwise inflate DCG above IDCG (> 1.0) and mask missing relevant documents",
          "Because nDCG@k only evaluates queries with empty relevant_doc_ids",
          "Because Recall@k requires logarithmic discounting",
          "Because MRR counts the total number of retrieved chunks rather than the first relevant rank"
        ],
        "answer": 0,
        "explain": "Counting repeated chunks of the same relevant doc_id multiple times can push DCG above the ideal single-doc IDCG; rewarding only the first appearance keeps nDCG@k strictly in [0, 1]."
      }
    ]
  },
  "llm-guardrails-eval-routing": {
    "topic": "Structured LLM Guardrails, Prompt Routing & Eval Harness",
    "passScore": 70,
    "questions": [
      {
        "id": "lg-q1",
        "prompt": "Why should a PII redaction step mask `sk-...` API keys and 16-digit card numbers before running phone-number regex matching?",
        "options": [
          "Because API keys and card numbers contain digit runs that a 10-digit phone regex could partially match and corrupt",
          "Because Python's re module cannot match email addresses after phone numbers",
          "Because Pydantic automatically converts phone numbers into API keys",
          "Because phone numbers must never be masked in customer support logs"
        ],
        "answer": 0,
        "explain": "Long digit sequences inside API keys or payment cards can match looser phone patterns, leaving leftover characters or misclassifying secret leaks unless longer/prefixed secrets are scrubbed first."
      },
      {
        "id": "lg-q2",
        "prompt": "Why does `parse_with_repair()` pass the exact JSON/Pydantic validation error back into the LLM prompt on retry rather than simply calling the model again with the original prompt?",
        "code": "current_prompt = f\"{prompt}\\nPREVIOUS_OUTPUT_ERROR: {err_msg}\"",
        "options": [
          "To increase the response latency to match reasoning-70b",
          "Because structured validation feedback tells the model which field or constraint failed so it can self-correct deterministically",
          "Because Python raises SyntaxError unless the prompt string changes length",
          "To bypass output policy checks on the second attempt"
        ],
        "answer": 1,
        "explain": "Feeding concrete field-level errors (e.g., confidence > 1.0 or missing summary length) gives the LLM exact repair instructions instead of repeating the same failure."
      },
      {
        "id": "lg-q3",
        "prompt": "In a complexity-aware LLM router (`fast-8b` vs `reasoning-70b`), what is the primary benefit of routing simple single-policy queries to `fast-8b`?",
        "options": [
          "It disables Pydantic schema validation for low-risk tickets",
          "It guarantees 100% cache hit rates without storing responses",
          "It substantially lowers per-request token cost and latency while reserving expensive reasoning capacity for complex or high-risk prompts",
          "It removes the need for prompt-injection detection"
        ],
        "answer": 2,
        "explain": "Routing low-complexity queries to a small fast tier cuts cost and latency dramatically while high-risk or multi-policy queries still receive the stronger reasoning model."
      },
      {
        "id": "lg-q4",
        "prompt": "Why must `ResponseCache` include the target model name alongside the normalized prompt when constructing a cache key?",
        "options": [
          "To prevent SHA-256 hash collisions on single-word prompts",
          "Because cache hits must expire after exactly one request",
          "Because Python dictionaries cannot hash whitespace-normalized strings",
          "So a cached response generated by `fast-8b` is not mistakenly served when routing selects `reasoning-70b`"
        ],
        "answer": 3,
        "explain": "Keying on `(normalized_prompt, model)` prevents cross-tier contamination when routing policies or risk hints select a different model tier for the same text."
      },
      {
        "id": "lg-q5",
        "prompt": "Even when a `TicketTriage` payload passes Pydantic format checks, why is `validate_output_policy()` still required before returning the answer?",
        "options": [
          "Schema format checks cannot verify that a cited `policy_id` actually exists in `policies.json` or that free-text summaries did not re-emit unmasked PII",
          "Pydantic v2 does not support string length constraints",
          "Output policy checks convert JSON responses into SQL queries",
          "It automatically lowers the model's temperature parameter"
        ],
        "answer": 0,
        "explain": "Structural schemas validate types and regex formats (like POL-FAKE-99), whereas semantic output policy guards verify grounded policy IDs against the policy store and catch leaked PII in text fields."
      },
      {
        "id": "lg-q6",
        "prompt": "What happens once `CircuitBreakerGateway` transitions to the `open` state after exceeding consecutive failures or its USD budget cap?",
        "options": [
          "It deletes all entries from ResponseCache and retries infinitely",
          "It immediately short-circuits incoming requests to a safe deterministic fallback payload without invoking the upstream LLM",
          "It automatically switches all traffic to reasoning-70b",
          "It disables prompt-injection blocking until manually restarted"
        ],
        "answer": 1,
        "explain": "An open circuit breaker protects latency, uptime, and spend by immediately returning a safe fallback response instead of making doomed or over-budget LLM calls."
      }
    ]
  },
  "stateful-sql-support-agent": {
    "topic": "Stateful SQL & Memory Support Agent with Approval Gates",
    "passScore": 70,
    "questions": [
      {
        "id": "sa-q1",
        "prompt": "Why should a SQL support agent introspect sqlite_master and PRAGMA metadata dynamically instead of hardcoding table names?",
        "options": [
          "Grounding prompts in live column names and foreign keys reduces hallucinated schema references and catches schema evolution",
          "PRAGMA statements automatically encrypt all database rows at rest",
          "sqlite_master lets any SELECT query bypass read-only file permissions",
          "Dynamic introspection converts SQLite databases into PostgreSQL automatically"
        ],
        "answer": 0,
        "explain": "Inspecting sqlite_master, PRAGMA table_info, and PRAGMA foreign_key_list supplies accurate table, column, and join relationships at runtime while filtering out internal sqlite_% metadata tables."
      },
      {
        "id": "sa-q2",
        "prompt": "Why do production read-only SQL sandboxes combine string-aware SQL validation with SQLite ?mode=ro URI connections and set_authorizer?",
        "options": [
          "Because ?mode=ro speeds up SELECT queries by skipping indexes",
          "Defense-in-depth blocks multi-statement injections (; DROP) and forbidden keywords at the parser layer while enforcing kernel/engine-level read-only guarantees",
          "set_authorizer automatically fixes syntax errors in invalid SQL",
          "String-aware validation is only needed for numeric LIMIT values"
        ],
        "answer": 1,
        "explain": "Validating single SELECT/WITH queries outside string literals prevents multi-statement and comment-based injections, while ?mode=ro and SQLite's authorizer enforce read-only execution even if a parser check were bypassed."
      },
      {
        "id": "sa-q3",
        "prompt": "When an agent generates a SELECT query referencing a nonexistent column or table, why return a structured SQLError hint instead of crashing?",
        "options": [
          "Structured hints automatically grant write access to create the missing table",
          "The agent can read the hint (such as available tables) and self-correct its SQL query on the next turn",
          "SQLError strings bypass token budget limits in SlidingWindowMemory",
          "SQLite requires every query error to be logged in audit_logs"
        ],
        "answer": 1,
        "explain": "Returning a structured SQLError observation with valid table/schema hints lets the agent diagnose its mistake and issue a repaired SELECT query without crashing the conversation."
      },
      {
        "id": "sa-q4",
        "prompt": "How does pairing a pinned SlidingWindowMemory buffer with rolling summary compression solve long-conversation context limits?",
        "options": [
          "It drops the system prompt first whenever the token limit is approached",
          "It keeps the system prompt pinned and newest turns raw while distilling evicted turns into a compact summary and structured facts",
          "It stores the full unedited chat transcript inside sqlite_master",
          "It disables token counting after the fifth turn"
        ],
        "answer": 1,
        "explain": "Pinning the system prompt preserves agent instructions, keeping recent raw turns maintains conversational fluency, and rolling fact extraction prevents early customer IDs and preferences from disappearing when older turns are evicted."
      },
      {
        "id": "sa-q5",
        "prompt": "Why should per-customer episodic memory tests copy support.db into an isolated :memory: SQLite connection via backup()?",
        "options": [
          "SQLite ON CONFLICT upserts only work in :memory: databases",
          "It keeps repeated test and student runs 100% idempotent without mutating the shared on-disk fixture",
          "SQLite ?mode=ro connections automatically write changes back to disk on close",
          "It removes the need for parameterized SQL queries"
        ],
        "answer": 1,
        "explain": "Copying the read-only fixture into an isolated :memory: connection ensures upserts, approved mutations, and audit log writes run cleanly while leaving support.db on disk untouched across repeated runs."
      },
      {
        "id": "sa-q6",
        "prompt": "In a human-in-the-loop approval gate, why verify both a single-use approval token and a recomputed SHA-256 payload_hash before executing a refund?",
        "options": [
          "To let the agent reuse the same token across multiple different orders",
          "To guarantee the approved action cannot be replayed and that parameters like amount_cents were not tampered with after approval",
          "To convert SQLite transactions into eventually consistent writes",
          "To allow SQL comments inside audit_logs"
        ],
        "answer": 1,
        "explain": "Checking consumed/single-use status prevents token replay attacks, and recomputing payload_hash with constant-time comparison ensures the executed parameters match the exact payload the human approved."
      }
    ]
  },
  "visual-anomaly-detection": {
    "topic": "Industrial Visual Anomaly Detection with Convolutional Autoencoders",
    "passScore": 70,
    "questions": [
      {
        "id": "va-q1",
        "prompt": "Why is a convolutional autoencoder trained exclusively on normal defect-free patches for industrial visual anomaly detection?",
        "options": [
          "Because PyTorch Conv2d layers cannot accept labeled training images",
          "So the bottleneck learns only the normal surface manifold and produces high reconstruction error on unseen defects",
          "Because defects occur too frequently to fit into CPU memory",
          "To force the decoder sigmoid layer to output binary segmentation masks directly"
        ],
        "answer": 1,
        "explain": "In one-class surface inspection, manufacturing defects are rare and diverse. Training strictly on normal patches teaches the bottleneck to reconstruct clean textures accurately while failing to reproduce unexpected scratches or spots."
      },
      {
        "id": "va-q2",
        "prompt": "Why do we combine pixel-wise MSE with an L1 spatial gradient difference in reconstruction_loss()?",
        "options": [
          "MSE alone blurs fine woven or brushed textures, while gradient L1 penalizes edge differences along X and Y",
          "Gradient L1 replaces backpropagation with connected-component search",
          "MSE cannot be differentiated with Adam on CPU tensors",
          "Gradient L1 normalizes uint8 pixels from [0, 255] into [0, 1]"
        ],
        "answer": 0,
        "explain": "Standard MSE averages pixel intensities and tends to over-smooth high-frequency textures. Adding horizontal and vertical finite-difference L1 penalties preserves crisp normal grain and sharpens defect boundaries."
      },
      {
        "id": "va-q3",
        "prompt": "What happens to a (B, 3, 32, 32) batch after three stride-2 Conv2d(kernel_size=3, padding=1) layers with 16, 32, and 64 channels?",
        "options": [
          "It becomes (B, 64, 16, 16)",
          "It becomes (B, 64, 4, 4) before flattening to 1024 features",
          "It stays (B, 64, 32, 32)",
          "It becomes (B, 32, 2, 2)"
        ],
        "answer": 1,
        "explain": "Each stride-2 convolution with kernel_size=3 and padding=1 halves height and width: 32 -> 16 -> 8 -> 4, producing (B, 64, 4, 4) = 1024 flattened features."
      },
      {
        "id": "va-q4",
        "prompt": "Why is the raw channel-mean squared error map passed through 3x3 average pooling before computing the image anomaly score and bounding boxes?",
        "options": [
          "To downsample the image from 32x32 down to 8x8",
          "To suppress isolated single-pixel sensor noise while preserving spatially coherent defects",
          "To convert RGB images into grayscale PIL objects",
          "To zero out all pixels below 0.5 automatically"
        ],
        "answer": 1,
        "explain": "A 3x3 box filter (avg_pool2d with stride=1, padding=1) attenuates single-pixel noise spikes by a factor of ~9 while keeping multi-pixel scratches and spots prominent at full 32x32 resolution."
      },
      {
        "id": "va-q5",
        "prompt": "When calibrating the anomaly detection threshold on validation clean and defective scores, why test midpoints between adjacent sorted scores?",
        "options": [
          "Midpoints place the decision boundary centered in the separation margin rather than touching an observed sample",
          "Midpoints guarantee 100% recall even when all labels are zero",
          "Midpoints eliminate the need for computing precision and recall",
          "Midpoints increase the latent dimension of ConvEncoder"
        ],
        "answer": 0,
        "explain": "Evaluating midpoints between consecutive unique validation scores tests every distinct decision split and centers the optimal threshold safely inside the margin between normal and defective scores."
      },
      {
        "id": "va-q6",
        "prompt": "In extract_defect_boxes(), why discard connected components with pixel area smaller than min_area?",
        "options": [
          "To ignore minor boundary noise speckles so each returned box highlights a genuine surface defect",
          "Because connected-component BFS cannot visit diagonal neighbors",
          "To force every image to return at least five bounding boxes",
          "Because PyTorch tensors do not support integer bounding box coordinates"
        ],
        "answer": 0,
        "explain": "Filtering components below min_area removes tiny residual speckles that cross the threshold, leaving clean localized defect regions with reliable peak scores and higher mask IoU."
      }
    ]
  },
  "test-time-compute-mcts-prm": {
    "topic": "Test-Time Compute Scaling: MCTS, Best-of-N & Process Reward Verifier",
    "passScore": 70,
    "questions": [
      {
        "id": "tc-q1",
        "prompt": "Why does an Outcome Reward Model (ORM) struggle compared to a Process Reward Model (PRM) on multi-step reasoning tasks?",
        "options": [
          "ORMs can only evaluate final answers and cannot localize which intermediate step introduced a reasoning error or dead end",
          "ORMs require sorting vocabulary tokens alphabetically before scoring",
          "ORMs always reject correct solutions that take more than two steps",
          "ORMs cannot be trained using binary cross-entropy loss"
        ],
        "answer": 0,
        "explain": "Outcome Reward Models assign a single sparse reward at the end of a trajectory, whereas Process Reward Models provide dense step-by-step supervision so search algorithms like Beam Search and MCTS can prune flawed prefixes immediately."
      },
      {
        "id": "tc-q2",
        "prompt": "When can Majority Voting (Self-Consistency) fail even as the number of sampled rollouts N grows?",
        "code": "counts = Counter(traj[\"final_answer\"] for traj in rollouts)\nwinning_answer, _ = counts.most_common(1)[0]",
        "options": [
          "When the verifier replays each step against exact transition rules",
          "When deceptive intermediate traps cause multiple flawed trajectories to cluster on the same wrong answer",
          "When temperature is set above zero during sampling",
          "When every sampled trajectory reaches the exact target"
        ],
        "answer": 1,
        "explain": "Unsupervised Majority Voting ranks answers purely by frequency. On problems with seductive greedy traps, flawed paths often agree on a common wrong intermediate value and outvote a rarer valid solution."
      },
      {
        "id": "tc-q3",
        "prompt": "Why does ProcessRewardModel.forward() return raw logits instead of applying torch.sigmoid(), and why is BCEWithLogitsLoss preferred during training?",
        "code": "criterion = nn.BCEWithLogitsLoss()\nloss = criterion(model(X_train), y_train)",
        "options": [
          "Sigmoid inside forward() prevents ReLU layers from activating",
          "Raw logits force the model to output exact integers 0 and 1",
          "BCEWithLogitsLoss combines log-sigmoid and binary cross-entropy via the log-sum-exp trick for numerical stability",
          "BCEWithLogitsLoss automatically performs Monte Carlo Tree Search during backpropagation"
        ],
        "answer": 2,
        "explain": "Fusing sigmoid and cross-entropy inside BCEWithLogitsLoss avoids log(0) underflow and vanishing numerical precision when logits have large magnitude."
      },
      {
        "id": "tc-q4",
        "prompt": "In PRM Best-of-N trajectory reranking, why is min(step_probs) or prod(step_probs) typically preferred over mean(step_probs)?",
        "code": "score = score_trajectory(step_probs, method=\"min\")",
        "options": [
          "Mean aggregation penalizes single-step errors too aggressively",
          "Mean aggregation cannot handle probabilities between 0 and 1",
          "Product aggregation ignores the final step of the trajectory",
          "A chain of reasoning fails if any single intermediate step is invalid, so min/prod act as bottleneck detectors for the weakest link"
        ],
        "answer": 3,
        "explain": "A single invalid arithmetic or logical transition invalidates an entire reasoning chain. Aggregating with min or prod highlights the weakest step rather than letting several confident steps mask one fatal error."
      },
      {
        "id": "tc-q5",
        "prompt": "In MCTS UCB1 selection, what purpose does returning +infinity when node.visits == 0 serve alongside the exploration term c * prior * sqrt(ln(N_parent) / N_child)?",
        "code": "if node.visits == 0:\n    return float(\"inf\")\nreturn q + c * node.prior * math.sqrt(math.log(parent_visits) / node.visits)",
        "options": [
          "It forces MCTS to abandon tree search after one simulation",
          "It eliminates the need for backpropagation from leaf nodes",
          "It ensures every newly expanded child is evaluated at least once before UCB1 trades off empirical Q-value against under-explored priors",
          "It converts MCTS into breadth-first greedy search with beam width 1"
        ],
        "answer": 2,
        "explain": "Returning +inf for unvisited children guarantees initial coverage of expanded actions while avoiding division by zero; once visited, the UCB1 exploration bonus shrinks as N_child grows relative to ln(N_parent)."
      },
      {
        "id": "tc-q6",
        "prompt": "What key empirical insight does benchmarking Pass@1 across inference budgets N = 1, 4, 8, 16 demonstrate about test-time compute scaling?",
        "options": [
          "Increasing test-time search budget never improves Pass@1 on deterministic reasoning tasks",
          "Structured search guided by a calibrated PRM (Beam Search and MCTS) continues scaling Pass@1 on hard problems where single-pass Greedy CoT and Majority Voting plateau",
          "Greedy CoT always matches MCTS regardless of node budget",
          "Majority Voting always achieves 100% Pass@1 once N reaches 4"
        ],
        "answer": 1,
        "explain": "Test-time compute scaling unlocks substantial accuracy gains when extra compute is paired with step-level verification and tree search (Beam Search / MCTS) that prune dead ends and escape greedy traps."
      }
    ]
  },
  "bitemporal-memory-knowledge-graph": {
    "topic": "Bi-Temporal Agent Memory & Contradiction-Aware Knowledge Graph",
    "passScore": 70,
    "questions": [
      {
        "id": "bm-q1",
        "prompt": "Why does a bi-temporal knowledge graph track both valid_at/invalid_at and ingested_at/expired_at timelines instead of a single timestamp?",
        "options": [
          "To distinguish when a fact was true in the real world from when the agent learned or corrected its belief",
          "To automatically delete expired rows from SQLite after 30 days",
          "To allow multi-valued predicates to bypass Pydantic validation",
          "To avoid using foreign keys between episodes and edges"
        ],
        "answer": 0,
        "explain": "Valid time models real-world truth intervals [valid_at, invalid_at), while system time models when the agent ingested or expired a belief [ingested_at, expired_at), enabling both historical world queries and past system-belief audits."
      },
      {
        "id": "bm-q2",
        "prompt": "How should contradiction detection treat functional predicates (such as office_city) differently from multi_valued predicates (such as has_skill)?",
        "options": [
          "Functional predicates allow unlimited simultaneous values, while multi_valued predicates overwrite old values",
          "Functional predicates flag overlapping distinct objects for the same (subject, predicate) as contradictions, whereas multi_valued assertions coexist unless explicitly retracted",
          "Both functional and multi_valued predicates delete prior edges on every insert",
          "Contradiction detection only checks string equality on episode IDs"
        ],
        "answer": 1,
        "explain": "A person has only one active office_city at a given valid_at timestamp, so overlapping distinct values contradict and trigger supersession, whereas skills like Python, SQL, and Rust coexist concurrently."
      },
      {
        "id": "bm-q3",
        "prompt": "When Alice moves from New York to San Francisco on 2025-05-01, why does non-destructive supersession set invalid_at = '2025-05-01T00:00:00Z' and superseded_by instead of running SQL DELETE?",
        "options": [
          "SQLite prohibits DELETE statements inside :memory: databases",
          "Preserving closed edges keeps historical valid_time queries (e.g., 2025-03-01) accurate and maintains an auditable supersession_log",
          "Setting invalid_at converts functional predicates into multi_valued predicates",
          "Deleting rows would break entity alias canonicalization"
        ],
        "answer": 1,
        "explain": "Non-destructive invalidation preserves the real-world interval [2025-01-12, 2025-05-01) for historical time-travel queries while preventing the closed edge from appearing in current results."
      },
      {
        "id": "bm-q4",
        "prompt": "Suppose Bob joined AI Agents on 2025-06-05, and a delayed audit backfill arrives on 2025-07-20 stating Bob joined Security on 2025-04-01. What must chronological repair do?",
        "options": [
          "Mark Security as the current active team because its ingested_at is newest",
          "Close the earlier Platform edge at 2025-04-01, bound Security to invalid_at = 2025-06-05 (superseded_by AI Agents), and keep AI Agents as current truth",
          "Reject all facts whose valid_at is earlier than the most recent ingested_at",
          "Overwrite AI Agents with Security and reset supersession_log"
        ],
        "answer": 1,
        "explain": "Chronological repair orders non-expired functional edges by valid_at so backdated arrivals slot accurately into history without overwriting newer valid-time truth."
      },
      {
        "id": "bm-q5",
        "prompt": "Why must memory.db be opened via '?mode=ro' URI and cloned into ':memory:' with backup() during student runs and benchmarks?",
        "options": [
          "Because SQLite ?mode=ro allows INSERT statements directly on disk",
          "To guarantee the shared on-disk fixture stays 100% immutable across repeated runs while allowing full transactional writes inside isolated :memory: clones",
          "Because backup() automatically executes BM25 indexing",
          "To bypass half-open interval boundary checks"
        ],
        "answer": 1,
        "explain": "Opening memory.db read-only and cloning via backup() prevents one run's upserts or repairs from mutating disk state and breaking subsequent tests."
      },
      {
        "id": "bm-q6",
        "prompt": "How does HybridTemporalRetriever achieve 0% stale-fact leakage on contradiction traps like 'Where is Alice Chen office city now NYC?'?",
        "options": [
          "It scores all historical episodes with pure BM25 regardless of invalid_at",
          "It filters edges strictly to active facts at (valid_time, system_time) before BM25 + k-hop graph scoring, rejecting superseded NYC edges upfront",
          "It boosts older edges exponentially above recent edges",
          "It removes entity names from the query before tokenization"
        ],
        "answer": 1,
        "explain": "Filtering to active bi-temporal edges at the requested (valid_time, system_time) structurally eliminates superseded facts before BM25 and decayed k-hop graph fusion rank the candidates."
      }
    ]
  }
};
