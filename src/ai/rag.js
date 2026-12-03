
import { pipeline, env } from "@huggingface/transformers";
import { portfolioKnowledge } from "./knowledge.js";
// Vercel serverless cache configuration
env.cacheDir = "/tmp/huggingface-transformers";
env.useFSCache = true;
env.useBrowserCache = false;

// -----------------------------------------
// CONFIGURATION
// -----------------------------------------

const EMBEDDING_MODEL = "Xenova/all-MiniLM-L6-v2";
const INDEX_VERSION = "portfolio-index-v6";

const TOP_K = 4;
const MIN_SCORE = 0.50;
const MIN_SEMANTIC_SCORE = 0.30;

const SEMANTIC_WEIGHT = 0.65;
const KEYWORD_WEIGHT = 0.35;

const MAX_CHUNK_WORDS = 180;
const CHUNK_OVERLAP_WORDS = 30;

const BM25_K1 = 1.5;
const BM25_B = 0.75;

const IDENTITY_INTENT_BOOST = 0.12;
const EXACT_EMAIL_BOOST = 0.25;
const EXACT_PROJECT_BOOST = 0.25;

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been",
  "but", "by", "can", "could", "did", "do", "does",
  "for", "from", "had", "has", "have", "he", "her",
  "him", "his", "how", "i", "in", "is", "it", "its",
  "me", "my", "of", "on", "or", "our", "she", "should",
  "that", "the", "their", "them", "there", "these",
  "they", "this", "to", "us", "was", "we", "were",
  "what", "when", "where", "which", "who", "why",
  "will", "with", "would", "you", "your", "both",
]);

const UNSUPPORTED_TOPICS = [
  "kubernetes",
  "aws",
  "azure",
  "google cloud",
  "terraform",
  "docker swarm",
];

let extractorPromise = null;
let knowledgeIndexPromise = null;

// -----------------------------------------
// TEXT NORMALIZATION
// -----------------------------------------

function normalizeContent(text) {
  return String(text ?? "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeSearchText(text) {
  return normalizeContent(text)
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// -----------------------------------------
// TOKENIZATION
// -----------------------------------------

function tokenize(text) {
  const normalized = normalizeSearchText(text).toLowerCase();

  const emailRegex =
    /[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;

  const emails = normalized.match(emailRegex) || [];
  const remainingText = normalized.replace(emailRegex, " ");

  const words = remainingText
    .replace(/[^a-z0-9+#.]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  return [...emails, ...words];
}

function getDocumentTokens(text) {
  return tokenize(text).filter(
    (token) => !STOP_WORDS.has(token) && token.length > 1
  );
}

function getQueryTokens(text) {
  return [...new Set(getDocumentTokens(text))];
}

// -----------------------------------------
// DOCUMENT VALIDATION
// -----------------------------------------

function validateKnowledge() {
  if (!Array.isArray(portfolioKnowledge)) {
    throw new Error("Portfolio knowledge must be an array.");
  }

  const ids = new Set();

  for (const item of portfolioKnowledge) {
    if (
      !item ||
      typeof item.id !== "string" ||
      typeof item.title !== "string" ||
      typeof item.content !== "string" ||
      typeof item.source !== "string"
    ) {
      throw new Error("Invalid portfolio knowledge record.");
    }

    if (ids.has(item.id)) {
      throw new Error(`Duplicate knowledge ID: ${item.id}`);
    }

    if (!item.title.trim() || !item.content.trim()) {
      throw new Error(`Empty knowledge record: ${item.id}`);
    }

    ids.add(item.id);
  }
}

// -----------------------------------------
// CHUNKING
// -----------------------------------------

function splitIntoChunks(text) {
  const words = normalizeContent(text)
    .split(/\s+/)
    .filter(Boolean);

  if (words.length <= MAX_CHUNK_WORDS) {
    return [words.join(" ")];
  }

  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + MAX_CHUNK_WORDS, words.length);

    chunks.push(words.slice(start, end).join(" "));

    if (end === words.length) break;

    start = end - CHUNK_OVERLAP_WORDS;
  }

  return chunks;
}

function buildChunks() {
  validateKnowledge();

  const chunks = [];

  for (const document of portfolioKnowledge) {
    const contentChunks = splitIntoChunks(document.content);

    contentChunks.forEach((content, index) => {
      const chunk = {
        id: `${document.id}-chunk-${index + 1}`,
        documentId: document.id,
        title: document.title,
        content,
        source: document.source,
        category: document.source,
        chunkIndex: index,
        totalChunks: contentChunks.length,
      };

      const searchableText = normalizeSearchText(
        `${chunk.title}. ${chunk.content}`
      );

      const tokens = getDocumentTokens(searchableText);
      const frequencies = Object.create(null);

      for (const token of tokens) {
        frequencies[token] = (frequencies[token] || 0) + 1;
      }

      chunks.push({
        ...chunk,
        searchableText,
        tokens,
        frequencies,
        length: tokens.length,
      });
    });
  }

  return chunks;
}

// -----------------------------------------
// EMBEDDING MODEL
// -----------------------------------------

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline(
      "feature-extraction",
      EMBEDDING_MODEL
    ).catch((error) => {
      extractorPromise = null;
      throw error;
    });
  }

  return extractorPromise;
}

function validateVector(vector, expectedDimensions) {
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new Error("Invalid embedding vector.");
  }

  if (
    expectedDimensions !== undefined &&
    vector.length !== expectedDimensions
  ) {
    throw new Error("Embedding dimension mismatch.");
  }

  for (const value of vector) {
    if (!Number.isFinite(value)) {
      throw new Error("Embedding contains invalid numeric values.");
    }
  }

  return vector;
}

async function embedTexts(texts) {
  if (!texts.length) return [];

  const extractor = await getExtractor();

  const output = await extractor(texts, {
    pooling: "mean",
    normalize: true,
  });

  const vectors = output.tolist();

  if (
    !Array.isArray(vectors) ||
    vectors.length !== texts.length
  ) {
    throw new Error("Embedding model returned an unexpected result.");
  }

  const dimensions = vectors[0]?.length;

  return vectors.map((vector) =>
    validateVector(vector, dimensions)
  );
}

// -----------------------------------------
// COSINE SIMILARITY
// -----------------------------------------

function cosineSimilarity(a, b) {
  if (
    !Array.isArray(a) ||
    !Array.isArray(b) ||
    a.length !== b.length
  ) {
    throw new Error(
      "Cannot compare embeddings with different dimensions."
    );
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i += 1) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return Math.max(
    -1,
    Math.min(
      1,
      dotProduct / Math.sqrt(magnitudeA * magnitudeB)
    )
  );
}

// -----------------------------------------
// BM25 INDEX STATISTICS
// -----------------------------------------

function buildBM25Index(documents) {
  const documentFrequency = new Map();
  let totalLength = 0;

  for (const document of documents) {
    totalLength += document.length;

    const uniqueTokens = new Set(document.tokens);

    for (const token of uniqueTokens) {
      documentFrequency.set(
        token,
        (documentFrequency.get(token) || 0) + 1
      );
    }
  }

  return {
    totalDocuments: documents.length,
    averageLength: totalLength / Math.max(documents.length, 1),
    documentFrequency,
  };
}

// -----------------------------------------
// BM25 RETRIEVAL
// -----------------------------------------

function calculateBM25(queryTokens, document, index) {
  const {
    totalDocuments,
    averageLength,
    documentFrequency,
  } = index;

  let score = 0;

  for (const token of queryTokens) {
    const frequency = document.frequencies[token] || 0;

    if (!frequency) continue;

    const df = documentFrequency.get(token) || 0;

    const idf = Math.log(
      1 + (totalDocuments - df + 0.5) / (df + 0.5)
    );

    const lengthNormalization =
      frequency +
      BM25_K1 *
        (
          1 -
          BM25_B +
          BM25_B * (
            document.length / Math.max(averageLength, 1)
          )
        );

    score +=
      idf *
      (
        (frequency * (BM25_K1 + 1)) /
        lengthNormalization
      );
  }

  return score;
}

// -----------------------------------------
// KEYWORD COVERAGE
// -----------------------------------------

function calculateKeywordCoverage(queryTokens, document) {
  if (!queryTokens.length) return 0;

  const matched = queryTokens.filter(
    (token) => document.frequencies[token] > 0
  );

  return matched.length / queryTokens.length;
}

// -----------------------------------------
// QUESTION INTENT
// -----------------------------------------

function detectQuestionIntent(question) {
  const normalized = question.toLowerCase();

  if (
    /\bwho\s+is\s+sufiyan\b/.test(normalized) ||
    /\bwho\s+is\s+he\b/.test(normalized) ||
    /\bintroduce\s+sufiyan\b/.test(normalized) ||
    /\bwhat\s+does\s+sufiyan\s+do\b/.test(normalized) ||
    /\babout\s+sufiyan\b/.test(normalized) ||
    /\btell\s+me\s+about\s+sufiyan\b/.test(normalized)
  ) {
    return "identity";
  }

  if (
  /\bskills?\b|\btechnologies\b|\btech\s+stack\b|\bprogramming languages\b|\bbackend\b|\bback-end\b|\bserver[- ]side\b|\bfrontend\b|\bfront-end\b|\bapi development\b|\bdatabase\b|\bfull[- ]stack\b/.test(normalized)
) {
  return "skills";
}

  if (
    /\bprojects?\b|\bapplications?\b|\bwebsites?\b|\bclientflow\b|\bnutriai\b|\balfa\b/.test(normalized)
  ) {
    return "projects";
  }

  if (
    /\bexperience\b|\binternship\b|\bfreelance\b|\bpricing\b|\bprice\b|\bcost\b/.test(normalized)
  ) {
    return "experience";
  }

  if (
    /\bcontact\b|\bemail\b|\blinkedin\b|\bgithub\b|\bphone\b|\bportfolio link\b/.test(normalized)
  ) {
    return "contact";
  }

  return "general";
}

function getIntentCategory(intent) {
  const categories = {
    identity: ["About"],
    skills: ["Skills"],
    projects: ["Project"],
    experience: ["Experience"],
    contact: ["Contact"],
  };

  return categories[intent] || [];
}

// -----------------------------------------
// PROJECT QUESTION DETECTION
// -----------------------------------------

function isBroadProjectsQuestion(question) {
  const normalized = question.toLowerCase();

  const asksForProjects = /\bprojects?\b/i.test(normalized);

  const mentionsSpecificProject =
    /\b(nutriai|clientflow|alfa)\b/i.test(normalized);

  return asksForProjects && !mentionsSpecificProject;
}

// -----------------------------------------
// EXACT EMAIL DETECTION
// -----------------------------------------

function extractEmail(text) {
  const match = String(text ?? "").match(
    /[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/i
  );

  return match ? match[0].toLowerCase() : null;
}

// -----------------------------------------
// QUESTION VALIDATION
// -----------------------------------------

function isUnsupportedTechnicalQuestion(question) {
  const normalized = question.toLowerCase();

  for (const topic of UNSUPPORTED_TOPICS) {
    const escapedTopic = topic.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const topicRegex = new RegExp(`\\b${escapedTopic}\\b`, "i");

    if (!topicRegex.test(normalized)) continue;

    const topicExistsInKnowledge = portfolioKnowledge.some(
      (item) => {
        const content = normalizeSearchText(
          `${item.title} ${item.content}`
        ).toLowerCase();

        return topicRegex.test(content);
      }
    );

    if (!topicExistsInKnowledge) {
      return true;
    }
  }

  return false;
}

// -----------------------------------------
// KNOWLEDGE INDEX
// -----------------------------------------

async function buildKnowledgeIndex() {
  const documents = buildChunks();

  if (!documents.length) {
    throw new Error("Portfolio knowledge index is empty.");
  }

  const embeddings = await embedTexts(
    documents.map((item) => item.searchableText)
  );

  const dimensions = embeddings[0].length;

  const indexedDocuments = documents.map((document, index) => ({
    ...document,
    embedding: validateVector(embeddings[index], dimensions),
  }));

  return {
    version: INDEX_VERSION,
    model: EMBEDDING_MODEL,
    dimensions,
    documents: indexedDocuments,
    bm25: buildBM25Index(indexedDocuments),
  };
}

async function getKnowledgeIndex() {
  if (!knowledgeIndexPromise) {
    knowledgeIndexPromise = buildKnowledgeIndex().catch((error) => {
      knowledgeIndexPromise = null;
      throw error;
    });
  }

  return knowledgeIndexPromise;
}

// -----------------------------------------
// HYBRID RETRIEVAL
// -----------------------------------------

export async function retrievePortfolioContext(question) {
  const cleanQuestion =
    typeof question === "string"
      ? question.trim()
      : "";

  if (!cleanQuestion || cleanQuestion.length > 1000) {
    return [];
  }

  const queryTokens = getQueryTokens(cleanQuestion);

  if (!queryTokens.length) {
    return [];
  }

  if (isUnsupportedTechnicalQuestion(cleanQuestion)) {
    return [];
  }

  const intent = detectQuestionIntent(cleanQuestion);
  const preferredCategories = getIntentCategory(intent);
  const exactEmail = extractEmail(cleanQuestion);

  const broadProjectsQuestion =
    isBroadProjectsQuestion(cleanQuestion);

  const [queryVectors, index] = await Promise.all([
    embedTexts([normalizeSearchText(cleanQuestion)]),
    getKnowledgeIndex(),
  ]);

  const queryEmbedding = validateVector(
    queryVectors[0],
    index.dimensions
  );

  const bm25Scores = index.documents.map((document) =>
    calculateBM25(queryTokens, document, index.bm25)
  );

  const maxBM25 = Math.max(0, ...bm25Scores);

  const ranked = index.documents.map((document, position) => {
    const semanticRaw = cosineSimilarity(
      queryEmbedding,
      document.embedding
    );

    const semanticScore = Math.max(
      0,
      Math.min(1, semanticRaw)
    );

    const bm25Score =
      maxBM25 > 0
        ? bm25Scores[position] / maxBM25
        : 0;

    const keywordCoverage = calculateKeywordCoverage(
      queryTokens,
      document
    );

    const keywordScore = bm25Score * keywordCoverage;

    const baseScore =
      semanticScore * SEMANTIC_WEIGHT +
      keywordScore * KEYWORD_WEIGHT;

    const intentBoost =
      preferredCategories.includes(document.category)
        ? intent === "identity"
          ? IDENTITY_INTENT_BOOST
          : 0.06
        : 0;

    const documentText =
      `${document.title} ${document.content}`.toLowerCase();

    const exactEmailMatch =
      exactEmail && documentText.includes(exactEmail)
        ? EXACT_EMAIL_BOOST
        : 0;

   const normalizedQuestion = cleanQuestion
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

const normalizedTitle = document.title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

const exactProjectMatch =
  intent === "projects" &&
  document.category === "Project" &&
  ["nutriai", "clientflow", "alfa"].some(
    (projectName) =>
      normalizedQuestion.split(/\s+/).includes(projectName) &&
      normalizedTitle.includes(projectName)
  );

    const projectNameBoost = exactProjectMatch
      ? EXACT_PROJECT_BOOST
      : 0;

    const score = Math.min(
      1,
      baseScore +
        intentBoost +
        exactEmailMatch +
        projectNameBoost
    );

    return {
      id: document.id,
      documentId: document.documentId,
      chunkIndex: document.chunkIndex,
      title: document.title,
      content: document.content,
      source: document.source,
      category: document.category,
      score: Number(score.toFixed(4)),
      semanticScore: Number(semanticScore.toFixed(4)),
      cosineSimilarity: Number(semanticRaw.toFixed(4)),
      keywordScore: Number(keywordScore.toFixed(4)),
      keywordCoverage: Number(keywordCoverage.toFixed(4)),
      exactProjectMatch,
    };
  });

  // -----------------------------------------
  // BROAD PROJECT QUESTIONS
  // Return one best chunk for every actual project.
  // Do not reject projects because of low query similarity.
  // -----------------------------------------

  if (broadProjectsQuestion) {
    const bestProjectByDocument = new Map();

    for (const item of ranked) {
      if (item.category !== "Project") continue;

      const existing = bestProjectByDocument.get(item.documentId);

      if (!existing || item.score > existing.score) {
        bestProjectByDocument.set(item.documentId, item);
      }
    }

    return [...bestProjectByDocument.values()]
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP_K);
  }

  // -----------------------------------------
  // NORMAL RELEVANCE FILTERING
  // -----------------------------------------

  const bestByDocument = new Map();

  for (const item of ranked) {
    // Exact project-name matches are allowed through
    // even when their semantic score is relatively low.
    if (
      item.score < MIN_SCORE &&
      !item.exactProjectMatch
    ) {
      continue;
    }

    if (
      item.semanticScore < MIN_SEMANTIC_SCORE &&
      item.keywordCoverage < 0.5 &&
      !item.exactProjectMatch
    ) {
      continue;
    }

    const existing = bestByDocument.get(item.documentId);

    if (!existing || item.score > existing.score) {
      bestByDocument.set(item.documentId, item);
    }
  }

  return [...bestByDocument.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);
}
