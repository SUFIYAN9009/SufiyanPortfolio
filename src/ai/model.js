
import { pipeline, TextStreamer } from "@huggingface/transformers";
import { retrievePortfolioContext } from "./rag.js";

// -----------------------------------------
// CONFIGURATION
// -----------------------------------------

const MODEL_ID = "onnx-community/Qwen2.5-0.5B-Instruct";
const MIN_SCORE = 0.2;
const MAX_NEW_TOKENS = 140;

let generatorPromise = null;

// -----------------------------------------
// MODEL LOADING
// -----------------------------------------

function loadModel(onProgress) {
  if (!generatorPromise) {
    const files = new Map();

    const progress_callback = (info) => {
      if (info.status === "progress") {
        files.set(info.file, info.progress);

        const values = [...files.values()];
        const average =
          values.reduce((a, b) => a + b, 0) / values.length;

        onProgress?.(Math.round(average));
      }

      if (info.status === "ready") {
        onProgress?.(null);
      }
    };

    const attempt = (device) =>
      pipeline("text-generation", MODEL_ID, {
        dtype: "q4",
        device,
        progress_callback,
      });

    // Try GPU first, then fall back to WASM.
    generatorPromise = attempt("webgpu")
      .catch((gpuError) => {
        console.warn(
          "WebGPU unavailable. Falling back to WASM:",
          gpuError
        );

        return attempt("wasm");
      })
      .catch((error) => {
        generatorPromise = null;
        throw error;
      });
  }

  return generatorPromise;
}

// -----------------------------------------
// SYSTEM INSTRUCTIONS
// -----------------------------------------

const SYSTEM_PROMPT = `
You are the AI assistant on Sufiyan Ali Tanveer's developer portfolio.

YOUR PRIMARY RULE:
Answer using ONLY the facts explicitly stated in the supplied portfolio context.

STRICT FACTUAL RULES:
1. Never invent or assume facts about Sufiyan or his projects.
2. Never add features that are not explicitly described in the context.
3. Never describe an application as real-time, advanced, automated,
   intelligent, secure, scalable, or production-ready unless the context
   explicitly confirms that description.
4. Do not assume that a feature exists just because it is common in
   similar applications.
5. Do not invent technologies, functionality, results, statistics,
   clients, experience, or achievements.
6. Do not change project names, technology names, or URLs.
7. Do not claim that a project supports a capability unless the context
   explicitly confirms it.
8. If the visitor asks about a feature that is not documented, say
   that the portfolio does not specify that feature.
9. If the context does not contain the answer, say so briefly and
   suggest contacting Sufiyan at satkhanhello32199@gmail.com.

ANSWER STYLE:
- Use 2 to 4 short, professional sentences.
- Use simple, natural English.
- Answer the actual question directly.
- Mention relevant technologies when useful.
- Include a project URL when it is present in the context.
- Do not add numbered lists unless the visitor requests a list.
- Do not repeat the entire portfolio context.
- Do not write Question:, Answer:, or Context: labels.

SOURCE RESTRICTION:
The portfolio context is your only source of factual information.
Your general knowledge must never be used to fill gaps.
`;

// -----------------------------------------
// ANSWER CLEANING
// -----------------------------------------

function cleanAnswer(text = "") {
  return String(text)
    .split(
      /\n\s*(?:Question|User|Context|Portfolio context)\s*:/i
    )[0]
    .replace(/^\s*(?:Answer|Assistant)\s*:\s*/i, "")
    .trim();
}

// -----------------------------------------
// CONTEXT PREPARATION
// -----------------------------------------

function buildPortfolioContext(matches) {
  return matches
    .map((item, index) => {
      return `
SOURCE ${index + 1}
Category: ${item.source}
Title: ${item.title}
Information: ${item.content}
`;
    })
    .join("\n");
}

// -----------------------------------------
// FALLBACK RESPONSE
// -----------------------------------------

function createFallbackResponse(matches) {
  return {
    answer: matches[0].content,
    sources: matches.map((item) => ({
      title: item.title,
      source: item.source,
    })),
    fallback: true,
  };
}

// -----------------------------------------
// MAIN PORTFOLIO QUESTION ANSWER
// -----------------------------------------

export async function answerPortfolioQuestion(
  question,
  { onStatus, onToken, onProgress } = {}
) {
  const cleanQuestion =
    typeof question === "string"
      ? question.trim()
      : "";

  if (!cleanQuestion) {
    return {
      answer: "Please enter a question about Sufiyan's portfolio.",
      sources: [],
    };
  }

  if (cleanQuestion.length > 1000) {
    return {
      answer: "Please shorten your question and try again.",
      sources: [],
    };
  }

  try {
    // STEP 1: RETRIEVAL
    onStatus?.("search");

    const matches = await retrievePortfolioContext(cleanQuestion);

    if (!matches.length || matches[0].score < MIN_SCORE) {
      return {
        answer:
          "I couldn't find that information in Sufiyan's portfolio. You can ask about his skills, projects, experience, or contact details.",
        sources: [],
      };
    }

    const sources = matches.map((item) => ({
      title: item.title,
      source: item.source,
    }));

    const context = buildPortfolioContext(matches);

    // STEP 2: PREPARE MODEL INPUT
    const messages = [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: `
Use the following portfolio records to answer the visitor.

PORTFOLIO RECORDS:
${context}

VISITOR QUESTION:
${cleanQuestion}

Remember:
Only state facts explicitly supported by the portfolio records.
Do not add assumed features or unsupported details.
`,
      },
    ];

    // STEP 3: LOAD MODEL
    onStatus?.("model");

    const generator = await loadModel(onProgress);

    // STEP 4: GENERATE STREAMING RESPONSE
    onStatus?.("write");

    let raw = "";

    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,

      callback_function: (chunk) => {
        raw += chunk;
        onToken?.(cleanAnswer(raw));
      },
    });

    const output = await generator(messages, {
      max_new_tokens: MAX_NEW_TOKENS,
      do_sample: false,
      streamer,
    });

    // STEP 5: EXTRACT FINAL ANSWER
    const generated = output?.[0]?.generated_text;

    const final =
      cleanAnswer(
        Array.isArray(generated)
          ? generated.at(-1)?.content
          : generated
      ) || cleanAnswer(raw);

    if (!final) {
      throw new Error("The model returned an empty answer.");
    }

    return {
      answer: final,
      sources,
    };
  } catch (error) {
    // Keep the portfolio useful if model loading or generation fails.
    console.warn(
      "Model unavailable. Using retrieved portfolio information:",
      error
    );

    const matches = await retrievePortfolioContext(cleanQuestion);

    if (!matches.length) {
      return {
        answer:
          "I couldn't generate an answer right now. Please try again.",
        sources: [],
      };
    }

    return createFallbackResponse(matches);
  }
}
