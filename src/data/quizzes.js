// Quiz banks per project. Key = project id (string). Add more as projects grow.
// Each question: { id, prompt, code?, options: [string,string,string,string], answer: index, explain }

export const QUIZZES = {
  "3": {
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
        prompt: "Which technique directly helps a CNN generalize better on a small image dataset?",
        options: ["Removing the validation set", "Data augmentation", "Increasing batch size to the full dataset", "Turning off shuffling"],
        answer: 1,
        explain: "Augmentation (flips, crops, rotations, color jitter) artificially grows dataset diversity, helping the model generalize instead of memorize.",
      },
      {
        id: "q7",
        prompt: "In a multi-class image classifier, which activation is typically used on the final output layer?",
        options: ["ReLU", "Sigmoid", "Softmax", "Tanh"],
        answer: 2,
        explain: "Softmax converts raw logits into a probability distribution over classes that sums to 1 — exactly what multi-class classification needs.",
      },
      {
        id: "q8",
        prompt: "What does 'stride' control in a convolution operation?",
        options: [
          "How many filters are used",
          "How far the filter window moves at each step",
          "The learning rate of the layer",
          "The number of output classes",
        ],
        answer: 1,
        explain: "Stride sets the step size the kernel slides by across the input — a bigger stride means faster downsampling and fewer output positions.",
      },
    ],
  },
};

const FALLBACK_QUIZ = {
  topic: "General AI/ML Concepts",
  passScore: 70,
  questions: [
    {
      id: "f1",
      prompt: "What's the purpose of a train/validation split?",
      options: [
        "To make training faster",
        "To estimate how well the model generalizes to unseen data",
        "To reduce dataset storage size",
        "It's only needed for deployment",
      ],
      answer: 1,
      explain: "Validation data is held out from training so you get an honest read on how the model performs on data it hasn't memorized.",
    },
    {
      id: "f2",
      prompt: "Which of these is a supervised learning task?",
      options: ["Clustering customers by behavior", "Predicting house prices from labeled data", "Reducing dimensions with PCA", "Finding anomalies with no labels"],
      answer: 1,
      explain: "Supervised learning uses labeled input-output pairs — predicting price from labeled examples fits that definition exactly.",
    },
    {
      id: "f3",
      prompt: "What does 'epoch' mean in model training?",
      options: [
        "One full pass through the entire training dataset",
        "A single gradient update",
        "The final test score",
        "A type of neural network layer",
      ],
      answer: 0,
      explain: "One epoch = the model has seen every training example once. Training usually runs for multiple epochs.",
    },
    {
      id: "f4",
      prompt: "Which metric is most misleading on an imbalanced classification dataset?",
      options: ["F1 score", "Precision", "Recall", "Raw accuracy"],
      answer: 3,
      explain: "Plain accuracy can look great by just predicting the majority class, hiding poor performance on the minority class.",
    },
    {
      id: "f5",
      prompt: "What is the role of a learning rate?",
      options: [
        "It sets how large each weight update step is during training",
        "It sets the number of layers in the model",
        "It determines the dataset size",
        "It controls the output image resolution",
      ],
      answer: 0,
      explain: "Learning rate scales how big a step gradient descent takes — too high and training diverges, too low and it crawls.",
    },
  ],
};

export function getQuizForProject(projectId) {
  return QUIZZES[String(projectId)] ?? FALLBACK_QUIZ;
}