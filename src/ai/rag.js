
import { pipeline } from "@huggingface/transformers";
import { portfolioKnowledge } from "./knowledge.js";

const EMBEDDING_MODEL = "Xenova/all-MiniLM-L6-v2";
const TOP_K = 3;
const MIN_SCORE = 0.50;
const SEMANTIC_WEIGHT = 0.65;
const KEYWORD_WEIGHT = 0.35;

let extractorPromise = null;
let knowledgeEmbeddingsPromise = null;

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^a-z0-9+#.]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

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

async function embed(text) {
  const extractor = await getExtractor();

  const output = await extractor(text, {
    pooling: "mean",
    normalize: true,
  });

  return Array.from(output.data);
}

function cosineSimilarity(a, b) {
  let score = 0;

  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    score += a[i] * b[i];
  }

  return score;
}

function buildDocumentStats(item) {
  const tokens = tokenize(`${item.title} ${item.content}`);
  const frequencies = {};

  for (const token of tokens) {
    frequencies[token] = (frequencies[token] || 0) + 1;
  }

  return {
    ...item,
    tokens,
    frequencies,
    length: tokens.length,
  };
}

function calculateBM25(queryTokens, documents) {
  const totalDocuments = documents.length;

  const averageLength =
    documents.reduce((sum, doc) => sum + doc.length, 0) /
    Math.max(totalDocuments, 1);

  const documentFrequency = {};

  for (const token of new Set(queryTokens)) {
    documentFrequency[token] = documents.filter(
      (doc) => doc.frequencies[token]
    ).length;
  }

  const k1 = 1.5;
  const b = 0.75;

  return documents.map((doc) => {
    let score = 0;

    for (const token of queryTokens) {
      const frequency = doc.frequencies[token] || 0;

      if (!frequency) continue;

      const df = documentFrequency[token] || 0;

      const idf = Math.log(
        1 + (totalDocuments - df + 0.5) / (df + 0.5)
      );

      const denominator =
        frequency +
        k1 *
          (1 -
            b +
            b * (doc.length / Math.max(averageLength, 1)));

      score +=
        idf *
        ((frequency * (k1 + 1)) / denominator);
    }

    return score;
  });
}

async function getKnowledgeEmbeddings() {
  if (!knowledgeEmbeddingsPromise) {
    knowledgeEmbeddingsPromise = (async () => {
      const extractor = await getExtractor();

      const documents = portfolioKnowledge.map(buildDocumentStats);

      const output = await extractor(
        documents.map((item) => `${item.title}. ${item.content}`),
        {
          pooling: "mean",
          normalize: true,
        }
      );

      const vectors = output.tolist();

      return documents.map((item, index) => ({
        ...item,
        embedding: vectors[index],
      }));
    })().catch((error) => {
      knowledgeEmbeddingsPromise = null;
      throw error;
    });
  }

  return knowledgeEmbeddingsPromise;
}

export async function retrievePortfolioContext(question) {
  const cleanQuestion = question.trim();

  if (!cleanQuestion) return [];

  const [questionEmbedding, knowledge] = await Promise.all([
    embed(cleanQuestion),
    getKnowledgeEmbeddings(),
  ]);

  const queryTokens = tokenize(cleanQuestion);
  const bm25Scores = calculateBM25(queryTokens, knowledge);

  const maxBM25 = Math.max(...bm25Scores, 0);

  return knowledge
    .map((item, index) => {
      const semanticScore = cosineSimilarity(
        questionEmbedding,
        item.embedding
      );

      const keywordScore =
        maxBM25 > 0 ? bm25Scores[index] / maxBM25 : 0;

      const score =
        semanticScore * SEMANTIC_WEIGHT +
        keywordScore * KEYWORD_WEIGHT;

      return {
        id: item.id,
        title: item.title,
        content: item.content,
        source: item.source,
        score: Number(score.toFixed(4)),
        semanticScore: Number(semanticScore.toFixed(4)),
        keywordScore: Number(keywordScore.toFixed(4)),
      };
    })
    .filter((item) => item.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);
}
