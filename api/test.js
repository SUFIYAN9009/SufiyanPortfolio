
import { performance } from "node:perf_hooks";
import { GoogleGenAI } from "@google/genai";
import { retrievePortfolioContext } from "../src/ai/rag.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let ai;

function getAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  if (!ai) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
    });
  }

  return ai;
}

const SYSTEM_INSTRUCTION = `
You are Sufiyan AI, the assistant on Sufiyan Ali Tanveer's developer portfolio.

RULES:
- Answer using only the supplied retrieved portfolio context.
- Never invent skills, projects, employment, dates, achievements, or links.
- If the retrieved context does not contain the answer, clearly say that you do not have that information.
- Keep answers friendly, professional, and concise.
- When relevant, explain which technologies were used in a project.
- Suggest contacting Sufiyan at satkhanhello32199@gmail.com when appropriate.
`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed.",
    });
  }

  const requestStart = performance.now();

  try {
    const { question } = req.body || {};

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 1000
    ) {
      return res.status(400).json({
        error: "Please provide a valid question.",
      });
    }

    const cleanQuestion = question.trim();

    // Retrieve portfolio knowledge
    const retrievalStart = performance.now();

    const retrievedChunks =
      await retrievePortfolioContext(cleanQuestion);

    const retrievalTime = Math.round(
      performance.now() - retrievalStart
    );

    if (retrievedChunks.length === 0) {
      return res.status(200).json({
        answer:
          "I couldn't find relevant information about that in Sufiyan's portfolio. Please contact Sufiyan at satkhanhello32199@gmail.com for more details.",
        model: MODEL,
        timing: {
          retrievalMs: retrievalTime,
          geminiMs: 0,
          totalMs: Math.round(
            performance.now() - requestStart
          ),
        },
        retrieval: {
          strategy: "hybrid",
          chunksFound: 0,
          sources: [],
        },
      });
    }

    const context = retrievedChunks
      .map(
        (item, index) =>
          `[Source ${index + 1}: ${item.source} | ${item.title}]\n${item.content}`
      )
      .join("\n\n");

    // Generate answer with Gemini
    const geminiStart = performance.now();

    let response;

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        response = await getAI().models.generateContent({
          model: MODEL,
          contents: `
Retrieved portfolio context:

${context}

Visitor question:
${cleanQuestion}
`,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.2,
            maxOutputTokens: 400,
          },
        });

        break;
      } catch (error) {
        const status = Number(error.status);

        const errorMessage = String(
          error.message || ""
        ).toLowerCase();

        const quotaExceeded =
          status === 429 ||
          errorMessage.includes("resource_exhausted") ||
          errorMessage.includes("quota exceeded");

        if (quotaExceeded) {
          return res.status(503).json({
            error: "AI assistant usage limit reached.",
            code: "GEMINI_DAILY_QUOTA_EXCEEDED",
            message:
              "Please try again later. The AI assistant has reached its usage limit.",
          });
        }

        const retryable = [500, 502, 503, 504].includes(status);

        if (!retryable || attempt === 2) {
          throw error;
        }

        await new Promise((resolve) =>
          setTimeout(resolve, 1000)
        );
      }
    }

    const geminiTime = Math.round(
      performance.now() - geminiStart
    );

    return res.status(200).json({
      answer:
        response?.text ||
        "Gemini returned an empty response.",
      model: MODEL,
      timing: {
        retrievalMs: retrievalTime,
        geminiMs: geminiTime,
        totalMs: Math.round(
          performance.now() - requestStart
        ),
      },
      retrieval: {
        strategy: "semantic + BM25",
        chunksFound: retrievedChunks.length,
        sources: retrievedChunks.map((item) => ({
          id: item.id,
          title: item.title,
          score: item.score,
          semanticScore: item.semanticScore,
          keywordScore: item.keywordScore,
        })),
      },
    });
  } catch (error) {
    console.error("Sufiyan AI API error:", error);

    return res.status(500).json({
      error: "The AI assistant could not process your question.",
    });
  }
}

