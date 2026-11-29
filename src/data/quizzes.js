// Quiz banks per project (slug, UUID or id).
// Each question: { id, prompt, code?, options: [string,string,string,string], answer: index, explain }

export const QUIZZES = {
  // 1. Medical Image Segmentation
  "image-segmentation": {
    topic: "Medical Image Segmentation with U-Net",
    passScore: 70,
    questions: [
      {
        id: "is-q1",
        prompt: "What is the primary architectural feature of U-Net that preserves fine spatial details?",
        options: [
          "Fully connected layers at the bottleneck",
          "Skip connections between encoder and decoder",
          "Dropout layers after every convolution",
          "Global average pooling",
        ],
        answer: 1,
        explain: "Skip connections concatenate low-level feature maps from the encoder directly to the decoder, restoring fine-grained spatial information lost during downsampling.",
      },
      {
        id: "is-q2",
        prompt: "In binary medical image segmentation, what activation function is applied to the final output layer?",
        options: ["Softmax", "ReLU", "Sigmoid", "Tanh"],
        answer: 2,
        explain: "Sigmoid squashes the single-channel output logits into probabilities between 0 and 1 for each pixel in binary segmentation.",
      },
      {
        id: "is-q3",
        prompt: "Why is the Dice Loss preferred over standard Binary Cross Entropy (BCE) in medical image segmentation?",
        options: [
          "Dice Loss trains faster with large learning rates",
          "Dice Loss handles severe foreground/background class imbalance much better",
          "Dice Loss eliminates the need for normalization",
          "Dice Loss does not require gradients",
        ],
        answer: 1,
        explain: "In medical imaging, lesions/tumors typically cover only a tiny fraction of the image. Dice Loss focuses on the overlap rather than being dominated by vast background pixels.",
      },
      {
        id: "is-q4",
        prompt: "What is the mathematical relationship between the Dice Coefficient and Intersection over Union (IoU / Jaccard Index)?",
        options: ["Dice = 2 * IoU / (1 + IoU)", "Dice = IoU / 2", "Dice = 1 - IoU", "Dice = IoU^2"],
        answer: 0,
        explain: "The Dice coefficient is mathematically related to IoU by Dice = 2 * IoU / (1 + IoU). Both measure mask overlap.",
      },
      {
        id: "is-q5",
        prompt: "What operation does the U-Net decoder use to upsample feature maps?",
        options: [
          "MaxPooling2D",
          "Transposed Convolution (ConvTranspose2d) or Bilinear Upsampling",
          "AveragePooling2D",
          "Flatten followed by Dense",
        ],
        answer: 1,
        explain: "The decoder expands spatial resolution using transposed convolutions (learnable upsampling) or bilinear interpolation followed by standard convolutions.",
      },
      {
        id: "is-q6",
        prompt: "What shape does the target binary segmentation mask typically have for a batch of B images of size H x W?",
        options: ["(B, num_classes)", "(B, 1, H, W) or (B, H, W)", "(B, H * W)", "(B, 3, H, W)"],
        answer: 1,
        explain: "Binary masks assign a 0 or 1 to every pixel, resulting in shape (B, 1, H, W) or (B, H, W).",
      },
    ],
  },

  // 2. Image Classification
  "image-classification": {
    topic: "Image Classification with CNNs",
    passScore: 70,
    questions: [
      {
        id: "q1",
        prompt: "What does a convolutional filter primarily learn to detect in early layers of a CNN?",
        options: ["Object class labels", "Edges and simple textures", "Final softmax probabilities", "Dataset file paths"],
        answer: 1,
        explain: "Early conv layers pick up low-level features like edges, corners, and textures. Deeper layers combine these into complex shapes and eventually objects.",
      },
      {
        id: "q2",
        prompt: "Why do we normalize pixel values before feeding images into a CNN?",
        options: [
          "To make images load faster from disk",
          "To reduce the image resolution",
          "To keep inputs in a stable range so gradients train smoothly",
          "It's required by the file format",
        ],
        answer: 2,
        explain: "Normalizing (e.g. scaling 0-255 to 0-1 or standardizing) keeps activations and gradients well-behaved, which speeds up and stabilizes training.",
      },
      {
        id: "q3",
        prompt: "What is the main job of a pooling layer (e.g. MaxPool)?",
        options: [
          "Increase the number of channels",
          "Downsample feature maps and add translation invariance",
          "Apply the activation function",
          "Compute the loss",
        ],
        answer: 1,
        explain: "Pooling reduces spatial dimensions, cutting compute and making the model less sensitive to small shifts in where a feature appears.",
      },
      {
        id: "q4",
        code: "loss = criterion(outputs, labels)\nloss.backward()\noptimizer.step()",
        prompt: "In this PyTorch training snippet, what must happen right before this block on every iteration?",
        options: [
          "optimizer.zero_grad()",
          "model.eval()",
          "torch.no_grad()",
          "dataset.shuffle()",
        ],
        answer: 0,
        explain: "Gradients accumulate by default in PyTorch, so optimizer.zero_grad() clears old gradients before the new backward pass.",
      },
      {
        id: "q5",
        prompt: "Your model gets 98% train accuracy but only 62% validation accuracy. What's most likely happening?",
        options: ["Underfitting", "Overfitting", "Vanishing gradients", "The learning rate is zero"],
        answer: 1,
        explain: "A big train/val gap is the classic overfitting signature — the model memorized training data instead of generalizing.",
      },
      {
        id: "q6",
        prompt: "In a multi-class image classifier, which activation is typically used on the final output layer?",
        options: ["ReLU", "Sigmoid", "Softmax", "Tanh"],
        answer: 2,
        explain: "Softmax converts raw logits into a probability distribution over classes that sums to 1 — exactly what multi-class classification needs.",
      },
    ],
  },

  // 3. RAG with LlamaIndex
  "rag-llamaindex-huggingface-ollama": {
    topic: "RAG with LlamaIndex, HuggingFace & Ollama",
    passScore: 70,
    questions: [
      {
        id: "rag-q1",
        prompt: "What does RAG stand for in modern AI architectures?",
        options: [
          "Recurrent Auto-Regressive Generation",
          "Retrieval-Augmented Generation",
          "Random Attention Gradient",
          "Recursive Array Grouping",
        ],
        answer: 1,
        explain: "RAG stands for Retrieval-Augmented Generation, combining external knowledge retrieval with LLM text generation.",
      },
      {
        id: "rag-q2",
        prompt: "Why do we split long documents into smaller chunks before generating embeddings in a RAG pipeline?",
        options: [
          "To fit within embedding model context limits and improve retrieval precision",
          "Because vector databases only store strings shorter than 10 words",
          "Chunking encrypts the private data",
          "It reduces GPU memory to zero",
        ],
        answer: 0,
        explain: "Chunking ensures text fits within token limits of embedding models and ensures retrieved chunks are highly focused and relevant to specific queries.",
      },
      {
        id: "rag-q3",
        prompt: "What metric is commonly used to find the most relevant document chunks for a query embedding in vector space?",
        options: ["Cosine similarity or Dot product", "Mean Absolute Error", "Cross-entropy loss", "R-squared coefficient"],
        answer: 0,
        explain: "Cosine similarity measures the angle between the normalized query embedding vector and document chunk vectors to rank semantic relevance.",
      },
      {
        id: "rag-q4",
        prompt: "What is the primary role of Ollama in a local RAG development setup?",
        options: [
          "Vector indexing only",
          "Serving and running large language models locally via an API",
          "Web scraping documentation",
          "Generating synthetic image data",
        ],
        answer: 1,
        explain: "Ollama makes it seamless to pull, manage, and run open-source LLMs (like Llama 3, Mistral) locally on your machine.",
      },
      {
        id: "rag-q5",
        prompt: "What is 'chunk overlap' and why is it used during document chunking?",
        options: [
          "Duplicating chunks to avoid data loss on disk",
          "Including shared boundary tokens between consecutive chunks to preserve contextual continuity",
          "Running two LLMs at the same time",
          "Sorting chunks alphabetically",
        ],
        answer: 1,
        explain: "Chunk overlap ensures sentences or ideas split across chunk boundaries maintain complete context for semantic retrieval.",
      },
    ],
  },

  // 4. Object Detection
  "object-detection": {
    topic: "Object Detection with YOLO",
    passScore: 70,
    questions: [
      {
        id: "od-q1",
        prompt: "What is the core distinction between image classification and object detection?",
        options: [
          "Image classification predicts bounding boxes and classes for multiple objects, object detection only predicts one label",
          "Object detection predicts both the location (bounding boxes) and classes of multiple objects in an image",
          "Object detection only works on grayscale images",
          "There is no difference",
        ],
        answer: 1,
        explain: "Object detection localizes objects with bounding boxes and identifies their corresponding class labels.",
      },
      {
        id: "od-q2",
        prompt: "What does Non-Maximum Suppression (NMS) do in YOLO object detection?",
        options: [
          "Increases image resolution before inference",
          "Eliminates duplicate overlapping bounding boxes for the same object, keeping the highest confidence box",
          "Converts RGB images into BGR",
          "Computes the learning rate",
        ],
        answer: 1,
        explain: "NMS filters out redundant candidate bounding boxes covering the same object by checking IoU and confidence scores.",
      },
      {
        id: "od-q3",
        prompt: "What standard metric evaluates object detection models across multiple IoU thresholds?",
        options: ["mAP (Mean Average Precision)", "Perplexity", "BLEU score", "Mean Squared Error"],
        answer: 0,
        explain: "mAP (Mean Average Precision) measures precision across all recall levels and class categories, typically evaluated at IoU thresholds like 0.50 or 0.50:0.95.",
      },
      {
        id: "od-q4",
        prompt: "What format does YOLO bounding box coordinates (xywh) follow?",
        options: [
          "Top-left X, top-left Y, bottom-right X, bottom-right Y in raw pixels",
          "Normalized center X, center Y, width, and height relative to image dimensions",
          "Degrees, radians, width, height",
          "Raw byte offsets",
        ],
        answer: 1,
        explain: "YOLO formats bounding boxes as normalized (center_x, center_y, width, height) with values between 0.0 and 1.0.",
      },
      {
        id: "od-q5",
        prompt: "Why is YOLO (You Only Look Once) renowned for real-time applications compared to two-stage detectors like Faster R-CNN?",
        options: [
          "It requires no training",
          "It treats detection as a single regression problem in one forward pass",
          "It runs exclusively on CPUs",
          "It uses only linear models",
        ],
        answer: 1,
        explain: "Single-stage architectures predict bounding boxes and probabilities directly in a single forward pass, providing high frame rates.",
      },
    ],
  },

  // 5. Sentiment Analysis
  "sentiment-analysis": {
    topic: "Sentiment Analysis with HuggingFace",
    passScore: 70,
    questions: [
      {
        id: "sa-q1",
        prompt: "What is the purpose of tokenization in Transformer-based NLP pipelines?",
        options: [
          "Compressing raw text files into zip format",
          "Splitting raw text into subword units and mapping them to vocabulary token IDs",
          "Translating text into Spanish",
          "Removing all punctuation and vowels",
        ],
        answer: 1,
        explain: "Tokenizers convert text strings into subword tokens and corresponding numerical token IDs suitable for transformer embedding layers.",
      },
      {
        id: "sa-q2",
        prompt: "What does the attention_mask tensor indicate to a BERT/DistilBERT model?",
        options: [
          "Which tokens are real text tokens (1) versus padding tokens (0) to ignore",
          "The emotional sentiment of each word",
          "The GPU memory allocation",
          "The learning rate multiplier",
        ],
        answer: 0,
        explain: "The attention mask tells the self-attention mechanism to ignore padding tokens so they do not influence calculations.",
      },
      {
        id: "sa-q3",
        prompt: "In HuggingFace Transformers, what does the high-level pipeline('sentiment-analysis') abstraction handle?",
        options: [
          "Only raw text display",
          "End-to-end tokenization, model forward pass, and post-processing of output probabilities",
          "Database migrations",
          "Audio recording",
        ],
        answer: 1,
        explain: "The HuggingFace pipeline wraps preprocessing (tokenization), model inference, and output decoding into a single clean call.",
      },
      {
        id: "sa-q4",
        prompt: "What is fine-tuning in the context of pretrained transformer models?",
        options: [
          "Training a massive 500B model from complete scratch on raw internet text",
          "Taking a model pretrained on general language and adapting its weights on a task-specific labeled dataset",
          "Running code without syntax errors",
          "Converting PyTorch models to C++",
        ],
        answer: 1,
        explain: "Fine-tuning adapts rich pretrained language representations to downstream classification tasks with minimal training time.",
      },
    ],
  },

  // 6. Text Summarization
  "text-summarization": {
    topic: "Text Summarization & Translation with T5",
    passScore: 70,
    questions: [
      {
        id: "ts-q1",
        prompt: "What is the fundamental architectural paradigm of Google T5 (Text-to-Text Transfer Transformer)?",
        options: [
          "Every NLP task (summarization, translation, classification) is cast as a text-in, text-out problem",
          "It uses only CNNs without attention",
          "It is purely an encoder-only model like BERT",
          "It cannot process English text",
        ],
        answer: 0,
        explain: "T5 treats every NLP problem in a unified text-to-text format, prepending task prefixes like 'summarize:' or 'translate English to German:'.",
      },
      {
        id: "ts-q2",
        prompt: "Which metric is universally used to evaluate the quality of automated text summarization against reference summaries?",
        options: ["ROUGE (e.g. ROUGE-1, ROUGE-2, ROUGE-L)", "Inception Score", "Root Mean Squared Error", "Adjusted R-squared"],
        answer: 0,
        explain: "ROUGE (Recall-Oriented Understudy for Gisting Evaluation) calculates n-gram overlap between machine-generated and reference summaries.",
      },
      {
        id: "ts-q3",
        prompt: "What is the difference between extractive summarization and abstractive summarization?",
        options: [
          "Extractive selects and stitches existing sentences verbatim; abstractive paraphrases and generates new wording",
          "Extractive creates new vocabulary; abstractive deletes punctuation",
          "Extractive requires audio input",
          "They are identical techniques",
        ],
        answer: 0,
        explain: "Abstractive summarization synthesizes and rephrases content into fresh natural language, whereas extractive merely extracts existing sentences.",
      },
      {
        id: "ts-q4",
        prompt: "What decoding strategy balances fluency and diversity during seq2seq text generation?",
        options: [
          "Beam search or Top-p (nucleus) sampling",
          "Pure random selection without probabilities",
          "Greedy search on the lowest probability tokens",
          "Exhaustive brute force",
        ],
        answer: 0,
        explain: "Beam search tracks the top hypotheses, while top-p (nucleus) sampling samples from the most probable cumulative distribution, yielding fluent, non-repetitive summaries.",
      },
    ],
  },
};

// Aliases for UUIDs and legacy keys
QUIZZES["3"] = QUIZZES["image-classification"];
QUIZZES["b8ead011-6445-4484-9ab2-23473dbaab5a"] = QUIZZES["image-classification"];
QUIZZES["0184be6d-7ad5-434c-b36c-d99f2696eb87"] = QUIZZES["rag-llamaindex-huggingface-ollama"];
QUIZZES["4fc11ee9-a4f6-4c34-b131-d943e247d6ad"] = QUIZZES["object-detection"];
QUIZZES["92169fc6-d4af-41ae-aca8-2690e75797a8"] = QUIZZES["sentiment-analysis"];
QUIZZES["d62358a3-a686-42de-8b38-94b18c9011c2"] = QUIZZES["image-segmentation"];
QUIZZES["35c483b5-fadf-4aaa-9744-434071589195"] = QUIZZES["text-summarization"];

export function getQuizForProject(projectId) {
  const key = String(projectId).trim();
  return QUIZZES[key] || QUIZZES["image-segmentation"];
}
