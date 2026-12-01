
import "dotenv/config";
import express from "express";
import cors from "cors";
import { performance } from "node:perf_hooks";
import { GoogleGenAI } from "@google/genai";
import { retrievePortfolioContext } from "../src/ai/rag.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing from .env");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
});

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = `
You are Sufiyan AI, the assistant on Sufiyan Ali Tanveer's developer portfolio.

RULES:
- Answer using only the supplied retrieved portfolio context.
- Never invent skills, projects, employment, dates, achievements, or links.
- If the retrieved context does not contain the answer, clearly say that you do not have that information.
- Do not pretend to know information that is not provided.
- Keep answers friendly, professional, and concise.
- When relevant, explain which technologies were used in a project.
- Do not repeat the same information unnecessarily.
- Suggest contacting Sufiyan at satkhanhello32199@gmail.com when appropriate.
`;

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Sufiyan AI backend is running.",
    model: MODEL,
    retrieval: "hybrid",
  });
});

app.post("/api/test", async (req, res) => {
  const requestStart = performance.now();

  try {
    const { question } = req.body;

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Please provide a valid question.",
      });
    }

    const cleanQuestion = question.trim();

    // STEP 1: Measure retrieval time
    const retrievalStart = performance.now();

    const retrievedChunks = await retrievePortfolioContext(cleanQuestion);

    const retrievalTime = Math.round(
      performance.now() - retrievalStart
    );

    if (retrievedChunks.length === 0) {
      const totalTime = Math.round(
        performance.now() - requestStart
      );

      console.log(
        `Retrieval: ${retrievalTime}ms | Gemini: 0ms | Total: ${totalTime}ms`
      );

      return res.json({
        answer:
          "I couldn't find relevant information about that in Sufiyan's portfolio. Please contact Sufiyan at satkhanhello32199@gmail.com for more details.",
        model: MODEL,
        timing: {
          retrievalMs: retrievalTime,
          geminiMs: 0,
          totalMs: totalTime,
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

    // STEP 2: Measure Gemini response time
    const geminiStart = performance.now();

    let response;

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        response = await ai.models.generateContent({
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

        // Do not retry quota errors.
        if (quotaExceeded) {
          console.error("Gemini quota/rate limit reached.");

          return res.status(503).json({
            error: "AI assistant usage limit reached.",
            code: "GEMINI_DAILY_QUOTA_EXCEEDED",
            message:
              "Please try again later. The AI assistant has reached its usage limit.",
          });
        }

        // Retry only temporary server errors, once.
        const retryable = [500, 502, 503, 504].includes(status);

        if (!retryable || attempt === 2) {
          throw error;
        }

        console.log("Gemini temporary server error. Retrying once...");

        await new Promise((resolve) =>
          setTimeout(resolve, 1000)
        );
      }
    }

    const geminiTime = Math.round(
      performance.now() - geminiStart
    );

    const totalTime = Math.round(
      performance.now() - requestStart
    );

    // STEP 3: Print performance measurements
    console.log("--------------------------------");
    console.log(`Retrieval time: ${retrievalTime}ms`);
    console.log(`Gemini time:    ${geminiTime}ms`);
    console.log(`Total time:     ${totalTime}ms`);
    console.log("--------------------------------");

    res.json({
      answer:
        response.text ||
        "Gemini returned an empty response.",
      model: MODEL,
      timing: {
        retrievalMs: retrievalTime,
        geminiMs: geminiTime,
        totalMs: totalTime,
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
    console.error("RAG/Gemini request failed:", error);

    res.status(500).json({
      error: "The AI assistant could not process your question.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Sufiyan AI backend running at http://localhost:${PORT}`);
  console.log(`Using Gemini model: ${MODEL}`);
  console.log("Retrieval: Semantic search + BM25");
});
